// WebGLEngine/tools/ship/trainPlainSize-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/trainPlainSize-selfcheck.mjs      (about 60 s: the real search of section 5 is most of it)
//
// THE GATE OF tools/ship/trainPlainSize.mjs (+ trainPlainSizeCmd.mjs): the training of round 14 (sixteen plain-net searches on a 64-dive far-and-both training set, nothing else changed from round 13's FB arm), registered in brain/PLAIN_SIZE_WIP.md before it was written. Nothing here trains a search for real except one throwaway one (section 5): the rest is a stub search and an in-memory file system.
//   1  THE CONSTANTS   the family, the runs, the first and last index, the size 64, the two seed ranges (frozen), the arm with its mix, kinds and ledger (frozen), the recipe imported from the needs series, the registration's words and numbers, the command file's orientation step.
//   2  THE SET         the 64 dives against a construction made here (far then both; seeds 1 to 8 and then 300001 to 300024 inside a kind), the 16 of round 13's FB set inside it, the 48 new ones in no other set of the survey task and in no registered block, smoke shrinks every set, the held-out and pool left alone.
//   3  THE SPECS       round 13's: `all` is plain:4 to plain:19, lists and ranges, the refusals by name, the seed of spec k is 96520 + k.
//   4  ONE SEARCH      on a stub search: it is handed the arm's sets (train replaced, held-out and pool the old ones), the recipe and smoke; the record is the stub's plus the arm, mix, kinds, the two seed ranges and the dive count.
//   5  THE START       one REAL search at a throwaway recipe on the full sets: the START is rule-low06's on the 64-dive set (worked out here), on the four-kind held-out and pool (equal to the old plain ledger's and to round 13's FB ledger's start), 2,443 weights, the seed of the old family.
//   6  THE CHECKS      a good ledger passes; every failure by name (a search missing or twice, another family, a seed, a recipe, a START that disagrees, weights that do not fit, a record not marked as this arm for each of its five marks, round 13's FB records, a smoke record).
//   7  THE LEDGER      the checks line or CHECK FAILED first, the champion by the old rule, the gain of each search, NOT ELIGIBLE tags, no records.
//   8  THE COMMAND     parseArgs (refusals, defaults, every option; there is no --mix), `run` appends one line a search, resumes, refuses a file of another arm, recipe or smoke records, uses workers through the spawner, reports a failed search with the resume hint, `--one`, `report`, a real file, the command line as a child process.
// NOT CHECKED, said plainly: that a full-recipe search finds anything (that is the experiment); that four processes at once give the same records as one (the seeds are per job and nothing is shared, but no row races them).
//
// SABOTAGE LOG (2026-12-10), tools/ship/trainPlainSize.mjs, module sha256 2ffdf40d43d8a24030feeeefc5ba6c2ccb5ca5eee9d42aa1a70b01abc66e8400 (trainPlainSizeCmd.mjs a2f159de60121a27c339d935f3763854d1fddd1391158343505d5a22ef07ea78) -- 203 mutants: 169 mechanical (every comparison, sign, arithmetic operator, constant +-1 and boolean of every code line, one at a time), 28 by hand on the module (the new seed range shorter, shifted or the registered block's; the arm's kinds or ledger those of another arm; the set without FB16's 16 dives, with the new ones first, built on the deep-plain base, of one kind, or not frozen; the held-out replaced by the train set; smoke not shrinking the set or shrinking it when not smoke; the dive count a constant; a record without its arm mark or with the base range only; smoke not passed to the search or the child; the stale check ignoring the arm; the recipe comparison without the prune budget; the checks accepting any seed, not looking at the dive count or at the second seed range; the default runs the recipe's 4; more than one worker still run in process; a smoke ledger read without the flag; a record appended without its newline; the champion the worst held-out) and 6 by hand on the command file (no orientation step, another one, set after the module is loaded; no exit code; the first argument dropped; round 13's module loaded).
//   FIRST PASS (59 rows, the gate as committed, which is also the final gate: no row was added), run four ways at once: mechanical 120 red, 45 crashed (the gate died by its own named failure or an exception: counted as caught), 3 timed out, 1 went 0 red; hand on the module 27 red, 1 crashed; hand on the command file 3 red, 3 crashed.
//   THE THREE TIMEOUTS. P0007 (the length of the new-seed range turned from - 1 to + 1: 600,001 scenarios are built and the gate never ends): re-run alone it is killed by the wall clock after 8 rows have already gone red by name (the training set and the new dives), so it is caught by name before the hang. P0076 (a flag option set to false instead of true): at 180 s under four-way contention it ran out of time; re-run alone it finishes inside 100 s with 7 rows red by name (the options and the refusals). P0154 (io.spawner || the real child turned into &&: the stub spawner of section 8 is ignored and a real search starts in a child process): re-run alone for 700 s it is still killed with no row red yet, because the stub's answer is what the rows wait for and the real child is a full search; it is caught only by the wall clock, never by name (the same shape as the hung binary-search loops of the round 13 reader), said plainly.
//   THE ONE THAT WENT 0 RED, argued equivalent: P0168, line.slice(7) turned into slice(6) where the line is "RESULT {json}": the leftover space leads the JSON text and JSON.parse ignores leading whitespace, so the same object comes out. Result: 202 of 203 caught (199 by name or by the gate's own death, 3 by the wall clock only of which 2 had been red by name before the hang or when re-run), 1 argued equivalent. The full first pass was run once against the final gate (no row was added after it), and the sweep ran while the reader's sweep and the training start shared four cores.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as T from "../../brain/needsTask.mjs";
import * as U from "../../brain/tunedRule.mjs";
import * as SV from "../../brain/surveySeat.mjs";
import * as S from "./trainPlainSize.mjs";
import * as M from "./trainPlainMix.mjs";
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
console.log("trainPlainSize-selfcheck -- the training of round 14\n");

const id = (s) => `${s.kind}:${s.seed}`;
const newSeeds = Array.from({ length: 24 }, (_, i) => 300001 + i), baseSeeds = [1, 2, 3, 4, 5, 6, 7, 8];
const expectSet = () => ["far", "both"].flatMap((k) => [...baseSeeds, ...newSeeds].map((s) => `${k}:${s}`));

sec("1. THE CONSTANTS");
{
    const reg = fs.readFileSync(path.join(ENG, "brain/PLAIN_SIZE_WIP.md"), "utf8").split(/^## \d+\. RESULT/m)[0];   // the REGISTRATION only: a RESULT section appended later quotes the same words again
    ok("!! the family is plain, 20 runs, the searches 4 to 19, the size 64; the family, runs and range are round 13's (imported, not copied)", S.FAMILY === "plain" && S.RUNS === 20 && S.FIRST === 4 && S.LAST === 19 && S.SIZE === 64 && S.FAMILY === M.FAMILY && S.RUNS === M.RUNS && S.FIRST === M.FIRST && S.LAST === M.LAST);
    ok("!! the seed ranges: the base 1 to 8 is round 13's (the same frozen object), the new one is 300001 to 300024, and SEED_RANGES is [[1, 8], [300001, 300024]], all frozen", S.BASE_SEEDS === M.TRAIN_SEEDS && J(S.BASE_SEEDS) === J({ from: 1, to: 8 }) && J(S.NEW_SEEDS) === J({ from: 300001, to: 300024 }) && Object.isFrozen(S.NEW_SEEDS) && J(S.SEED_RANGES) === J([[1, 8], [300001, 300024]]) && Object.isFrozen(S.SEED_RANGES) && S.SEED_RANGES.every((r) => Object.isFrozen(r)));
    ok("!! the arm, frozen: b64 on the far-both mix with round 13's kinds (far and both), the ledger brain/plainSize64.jsonl", Object.isFrozen(S.ARM) && J(S.ARM) === J({ name: "b64", mix: "far-both", kinds: ["far", "both"], out: "brain/plainSize64.jsonl" }) && J(S.ARM.kinds) === J(M.MIXES["far-both"].kinds) && S.ARM.kinds === M.MIXES["far-both"].kinds);
    ok("!! the recipe is the needs series' (300 children, sigma 0.3, up to 4 weights, prune budget 60), imported and not copied; the spec name and the spec parser are round 13's", J(S.RECIPE) === J(D.RECIPE) && S.RECIPE === D.RECIPE && S.specName === M.specName && S.parseSpecs === M.parseSpecs && S.specName({ family: "plain", index: 7 }) === "plain:7");
    ok("!! the registration carries what this module implements: the ledger, the 64 dives, the two seed ranges, plain:4 to plain:19, the search seeds 96524 to 96539, runs 20, the 16 dives of FB inside the 64, the block seeds 310001 + 600 s", ["brain/plainSize64.jsonl", "64 dives, 32 of far and 32 of both", "seeds 300001 to 300024 of far and of both", "the 16 dives of FB (seeds 1 to 8 of far and of both)", "96524 to 96539", "`plain:4` to `plain:19`", "`--runs 20`", "310001 + 600 s", "60 evaluations", "the far dives first then the both dives, the seeds ascending inside a kind"].every((w) => reg.includes(w)) && /^## 3\. The questions/m.test(reg));
    const cmd = fs.readFileSync(path.join(HERE, "trainPlainSizeCmd.mjs"), "utf8");
    ok("!! the command file sets the first-order orientation step BEFORE it imports the module, and runs `command` on the process arguments", /import \{ setOrientationDefault \} from "\.\.\/\.\.\/physics\/mechanics\/rigidBody6dof\.mjs";/.test(cmd) && cmd.indexOf('setOrientationDefault("euler");') > cmd.indexOf("import { setOrientationDefault }") && cmd.indexOf('setOrientationDefault("euler");') < cmd.indexOf('await import("./trainPlainSize.mjs")') && /process\.exitCode = await command\(process\.argv\.slice\(2\)\);/.test(cmd));
}

sec("2. THE SET");
{
    const t = S.trainSetOf(), fb = M.trainSetOf("far-both");
    ok("!! the training set is 64 dives: far then both, inside a kind seeds 1 to 8 and then 300001 to 300024, each the task's own scenario for that seed and kind, none of plain or deep (32 and 32)", t.length === 64 && J(t.map(id)) === J(expectSet()) && t.every((s) => J(s) === J(T.scenario(s.seed, s.kind))) && t.filter((s) => s.kind === "far").length === 32 && t.filter((s) => s.kind === "both").length === 32 && t.every((s) => s.kind === "far" || s.kind === "both"));
    ok("!! round 13's FB set (16 dives) is inside it, each dive the same: the first 8 of the far dives and the first 8 of the both dives", fb.length === 16 && fb.every((d) => t.some((s) => J(s) === J(d))) && J(t.slice(0, 8)) === J(fb.slice(0, 8)) && J(t.slice(32, 40)) === J(fb.slice(8, 16)) && t.filter((s) => s.seed <= 8).length === 16);
    const sets = setsOf(), others = [...Object.values(sets).flat(), ...T.TRAIN_SET, ...T.HELD_OUT_SET, ...T.AUDIT_SET, ...T.BASELINE_SET].map(id), fresh = t.filter((s) => s.seed > 8);
    ok("!! the 48 new dives are in no other set of the survey task (the old train, held-out, pool, audits, reserve, baseline) and are 48, 24 of each kind", fresh.length === 48 && fresh.filter((s) => s.kind === "far").length === 24 && fresh.every((s) => !others.includes(id(s))) && others.length > 200);
    ok("!! the 64 dives' seeds lie outside every block of the series: round 11's 70001 to 79200, round 13's 130001 to 149200 and round 14's registered 310001 to 319600; and the held-out (11 to 20) and pool (21 to 32) seeds are not among them", t.every((s) => !(s.seed >= 70001 && s.seed <= 79200) && !(s.seed >= 130001 && s.seed <= 149200) && !(s.seed >= 310001 && s.seed <= 319600) && !(s.seed >= 11 && s.seed <= 32)));
    ok("!! the set is frozen and the same every time it is asked for", Object.isFrozen(t) && J(S.trainSetOf()) === J(t));
    const s1 = S.setsOfArm();
    ok("!! setsOfArm replaces the train set and nothing else: the held-out (seeds 11 to 20 of four kinds, 40 dives), the pool (seeds 21 to 32, 48), the audits and the reserve are the old sets, the same dives", J(s1.train.map(id)) === J(t.map(id)) && ["heldOut", "pool", "audit", "audit2", "reserve"].every((k) => J(s1[k]) === J(sets[k])) && s1.heldOut.length === 40 && s1.pool.length === 48);
    const sm = S.setsOfArm({ smoke: true }), smo = setsOf({ smoke: true });
    ok("!! smoke shrinks every set to every eighth dive: the train set to 8 dives (the 1st, 9th, 17th and so on), the others as setsOf does", sm.train.length === 8 && J(sm.train.map(id)) === J([0, 8, 16, 24, 32, 40, 48, 56].map((i) => id(t[i]))) && ["heldOut", "pool"].every((k) => J(sm[k]) === J(smo[k])));
}

sec("3. THE SPECS (round 13's parser, used as it is)");
{
    const all = S.parseSpecs("all");
    ok("!! 'all' is plain:4 to plain:19, sixteen specs in order; a list and a range read; both ends allowed", all.length === 16 && all.every((s, i) => s.family === "plain" && s.index === 4 + i) && J(S.parseSpecs(" plain:5 , plain:8-10 ").map(S.specName)) === J(["plain:5", "plain:8", "plain:9", "plain:10"]) && S.parseSpecs("plain:4-19").length === 16);
    ok("!! the refusals are by name: another family, below 4, above 19, a name twice, past the recipe's runs", throwsWith(() => S.parseSpecs("cx:5"), /cx:5 is not a plain search/) && throwsWith(() => S.parseSpecs("plain:3"), /plain:3 is outside plain:4 to plain:19/) && throwsWith(() => S.parseSpecs("plain:20"), /past the recipe/) && throwsWith(() => S.parseSpecs("plain:5,plain:4-6"), /plain:5 is named twice/));
    ok("!! the search seed of spec k is the old plain family's, 96520 + k (so the old, FB and b64 searches share their seeds)", D.seedOf({ family: "plain", index: 4 }) === 96524 && D.seedOf({ family: "plain", index: 19 }) === 96539 && all.every((s) => D.seedOf(s) === 96520 + s.index));
}

const rec = (k, over = {}) => ({ spec: `plain:${k}`, family: "plain", index: k, seed: 96520 + k, smoke: false, recipe: { ...S.RECIPE, runs: 20 }, weightCount: 3, trainScore: 0.9, improved: 1, neutral: 2, moved: 5, kept: 2, pruneEvals: 7, heldOut: 0.88, poolCrashed: 0, start: { train: 0.87, heldOut: 0.884, poolCrashed: 0 }, weights: [0.1, 0.2, 0.3], arm: "b64", mix: "far-both", trainKinds: ["far", "both"], trainSeeds: [[1, 8], [300001, 300024]], trainDives: 64, ...over });
const full = () => Array.from({ length: 16 }, (_, i) => rec(4 + i));

sec("4. ONE SEARCH (a stub search)");
{
    const calls = [], stub = (spec, opts, log) => { calls.push({ spec, opts }); log("stub says hello"); return { spec: S.specName(spec), family: spec.family, index: spec.index, seed: 96520 + spec.index, smoke: !!opts.smoke, recipe: { ...S.RECIPE, ...(opts.recipe || {}) }, weightCount: 3, weights: [1, 2, 3], heldOut: 0.5 }; };
    const logs = [], r = S.runSizeSearch({ family: "plain", index: 7 }, { search: stub, recipe: { iters: 3, runs: 20 } }, (m) => logs.push(m)), c = calls[0];
    ok("!! the search is handed the spec, the recipe, smoke false and the arm's sets: the train set replaced (the 64 dives), the held-out and pool the old ones; the seam is not passed on", calls.length === 1 && c.spec.index === 7 && J(c.opts.recipe) === J({ iters: 3, runs: 20 }) && c.opts.smoke === false && J(c.opts.sets.train.map(id)) === J(expectSet()) && J(c.opts.sets.heldOut) === J(setsOf().heldOut) && J(c.opts.sets.pool) === J(setsOf().pool) && !("search" in c.opts));
    ok("!! the record is the search's record, whole, plus arm b64, mix far-both, the kinds, the two seed ranges and trainDives 64; the log is passed through", r.spec === "plain:7" && r.heldOut === 0.5 && J(r.weights) === J([1, 2, 3]) && r.arm === "b64" && r.mix === "far-both" && J(r.trainKinds) === J(["far", "both"]) && J(r.trainSeeds) === J([[1, 8], [300001, 300024]]) && r.trainDives === 64 && J(logs) === J(["stub says hello"]));
    const sr = S.runSizeSearch({ family: "plain", index: 4 }, { search: stub, smoke: true }, () => {});
    ok("!! smoke goes through and shrinks the sets to every eighth dive: the record says smoke and 8 dives", sr.smoke === true && sr.trainDives === 8 && calls[1].opts.smoke === true && calls[1].opts.sets.train.length === 8 && calls[1].opts.sets.heldOut.length === setsOf({ smoke: true }).heldOut.length);
    const own = { train: [T.scenario(1, "far"), T.scenario(2, "far"), T.scenario(3, "far")], heldOut: [], pool: [] }, orr = S.runSizeSearch({ family: "plain", index: 5 }, { search: stub, sets: own }, () => {});
    ok("!! sets handed in are used as they are (the gate's seam) and trainDives counts the train set that was used", calls[2].opts.sets === own && orr.trainDives === 3);
    ok("!! with no stub the search is trainDecisionCircuit's runSearch (the default seam), not a copy", (() => { let got = null; try { S.runSizeSearch({ family: "plain", index: 4 }, { recipe: { iters: 1, pruneBudget: 1 }, smoke: true, policy: { handWeights: () => { got = "hand"; throw new Error("stop"); } } }, () => {}); } catch (e) { return got === "hand" && /stop/.test(e.message); } return false; })());
}

sec("5. THE START (one real search at a throwaway recipe on the full sets)");
{
    const rule = T.flyDecision(U.tunedSeat(SV.SURVEY_ROUND33, U.WIDE_BOUNDS)), gauge = { gauge: T.GAUGE };
    const sets = setsOf(), oldStart = readRecords(fs.readFileSync(path.join(ENG, "brain/plainFamilyTrainingPlain.jsonl"), "utf8"))[0].start, fbStart = readRecords(fs.readFileSync(path.join(ENG, "brain/plainMixFarBoth.jsonl"), "utf8"))[0].start;
    const wantHeld = T.evaluate(rule, sets.heldOut, gauge).score, wantPool = T.evaluate(rule, sets.pool, gauge).crashed, want = T.evaluate(rule, S.trainSetOf(), gauge).score;
    const r = S.runSizeSearch({ family: "plain", index: 4 }, { recipe: { iters: 1, pruneBudget: 1 } }, () => {});
    ok(`!! the START is rule-low06 on the 64-dive train set (${want.toFixed(4)}), on the four-kind held-out (${wantHeld.toFixed(4)}) and pool (${wantPool} crushed); the held-out and pool numbers equal the old plain ledger's START and round 13's FB ledger's; 2,443 weights; seed 96524; the arm marks`, r.start.train === want && r.start.heldOut === wantHeld && r.start.poolCrashed === wantPool && r.start.heldOut === oldStart.heldOut && r.start.poolCrashed === oldStart.poolCrashed && r.start.heldOut === fbStart.heldOut && r.start.poolCrashed === fbStart.poolCrashed && r.weightCount === 2443 && r.weights.length === 2443 && r.seed === 96524 && r.arm === "b64" && r.trainDives === 64 && r.smoke === false && J(r.recipe) === J({ ...S.RECIPE, iters: 1, pruneBudget: 1 }), `${r.start.train} vs ${want}; held ${r.start.heldOut} vs ${wantHeld} / old ${oldStart.heldOut} / FB ${fbStart.heldOut}`);
    const a16 = T.evaluate(rule, M.trainSetOf("far-both"), gauge).score;
    ok("!! the rule scores differently on the 64-dive set than on round 13's 16-dive FB set (so the fitness the search reaches for really is the larger set's), and FB's start train score is the 16-dive one", want !== a16 && fbStart.train === a16, `${want.toFixed(4)} vs ${a16.toFixed(4)} (FB ledger start ${fbStart.train})`);
}

sec("6. THE CHECKS");
{
    const C = (r) => S.checksOf(r);
    ok("!! sixteen searches, plain:4 to plain:19 once each, the registered recipe, one start, the weights fit, every record marked: no failure", C(full()).length === 0);
    const rev = full().reverse(), shuf = full().sort((p, q) => ((p.index * 7) % 16) - ((q.index * 7) % 16));
    ok("!! the order of the lines does not matter: a ledger written backwards and one in a scrambled order pass every check, and the report lists the searches in index order", rev[0].index === 19 && C(rev).length === 0 && shuf[0].index !== 4 && C(shuf).length === 0 && S.reportLines(rev).filter((l) => /^      k \d+:/.test(l)).map((l) => Number(/^      k (\d+):/.exec(l)[1])).join() === Array.from({ length: 16 }, (_, i) => 4 + i).join());
    const miss = full().filter((r) => r.index !== 9), dup = [...full(), rec(5)];
    ok("!! a missing search is named (4 to 8 and 10 to 19), a search twice is named, an empty ledger reads 'none'", C(miss).some((x) => /^plain has the searches 4,5,6,7,8,10,11,12,13,14,15,16,17,18,19 \(it needs 4 to 19, once each\)$/.test(x)) && C(dup).some((x) => /plain has the searches 4,5,5,6/.test(x)) && C([]).some((x) => /plain has the searches none/.test(x)));
    ok("!! a record of another family is counted and named", C([...full(), { ...rec(3), family: "cx", spec: "cx:3" }]).some((x) => /^1 record\(s\) of a family other than plain$/.test(x)));
    ok("!! a seed that is not 96520 + the index is named", C(full().map((r) => (r.index === 6 ? { ...r, seed: 96527 } : r))).some((x) => /a search whose seed is not 96520 \+ its index/.test(x)));
    ok("!! a record of another recipe is named, for the iterations, the runs, the sigma, the weights a child and the prune budget each", [["iters", 299], ["runs", 4], ["sigma", 0.31], ["maxK", 3], ["pruneBudget", 61]].every(([k, v]) => C(full().map((r) => (r.index === 6 ? { ...r, recipe: { ...r.recipe, [k]: v } } : r))).some((x) => /a record whose recipe is not the registered one/.test(x))));
    ok("!! a ledger whose records disagree about the START is named, for the train score, the held-out score and the pool crushed count each; a record with no start is named too", ["train", "heldOut", "poolCrashed"].every((k) => C(full().map((r) => (r.index === 8 ? { ...r, start: { ...r.start, [k]: 0.5 } } : r))).some((x) => /records disagree about the START/.test(x))) && C(full().map((r) => (r.index === 8 ? { ...r, start: undefined } : r))).some((x) => /disagree about the START/.test(x)));
    ok("!! a record whose weights do not fit the count (two of three, or not an array) is named", C(full().map((r) => (r.index === 5 ? { ...r, weights: [1, 2] } : r))).some((x) => /a record whose weights do not fit its count/.test(x)) && C(full().map((r) => (r.index === 5 ? { ...r, weights: null } : r))).some((x) => /a record whose weights do not fit its count/.test(x)));
    const marks = (over) => C(full().map((r) => (r.index === 7 ? { ...r, ...over } : r))), markRe = /a record not marked as the b64 arm \(the far-both mix, seeds 1 to 8 and 300001 to 300024, 64 dives\)/;
    ok("!! a record not marked as this arm is named, for each mark alone: the arm, the mix, the kinds (one, or in the wrong order), the seed ranges (the base alone, a shortened new range, the two ranges swapped, a flat pair) and the dive count (16, 63)", [{ arm: "fb" }, { mix: "deep-plain" }, { trainKinds: ["far"] }, { trainKinds: ["both", "far"] }, { trainSeeds: [[1, 8]] }, { trainSeeds: [[1, 8], [300001, 300023]] }, { trainSeeds: [[300001, 300024], [1, 8]] }, { trainSeeds: [1, 8] }, { trainDives: 16 }, { trainDives: 63 }].every((o) => marks(o).some((x) => markRe.test(x))));
    ok("!! round 13's FB ledger read as this arm fails on the marks (no arm, seeds [1, 8], 16 dives), and a ledger with a missing mark field is named", C(full().map((r) => ({ ...r, arm: undefined, trainSeeds: [1, 8], trainDives: 16 }))).some((x) => markRe.test(x)) && C(full().map((r) => (r.index === 7 ? { ...r, arm: undefined } : r))).some((x) => markRe.test(x)));
    ok("!! a smoke record is named", C(full().map((r) => (r.index === 7 ? { ...r, smoke: true } : r))).some((x) => /plain has a smoke record/.test(x)));
}

sec("7. THE LEDGER");
{
    const good = S.reportLines(full());
    ok("!! a good file reads the checks line, then the arm line (weights, the 64-dive train set and its seeds, start, eligible count, champion) and one line a search with its gain", good[0] === "checks: sixteen plain searches (plain:4 to plain:19), one recipe, one start, the b64 arm (64 far-and-both dives)" && good[1] === "  b64" + " ".repeat(8) + "3 weights; train set 64 dives of far and both (seeds 1 to 8 and 300001 to 300024); start train 0.8700 held-out 0.8840 pool crushed 0; 16 of 16 searches eligible; champion k 4: train 0.9000, held-out 0.8800, pool crushed 0, 2 weights kept of 5 moved" && good.length === 18 && good[2] === "      k 4: train 0.9000 (gain 0.0300), held-out 0.8800, pool crushed 0, moved 5, kept 2" && /k 19: /.test(good[17]));
    const bad = S.reportLines(full().filter((r) => r.index !== 12));
    ok("!! a failed check is the first line, 'CHECK FAILED -- ...', and the 'checks:' line is absent", /^CHECK FAILED -- plain has the searches 4,5,6,7,8,9,10,11,13/.test(bad[0]) && !bad.some((l) => /^checks:/.test(l)));
    const none = S.reportLines(full().map((r) => ({ ...r, poolCrashed: 2 })));
    ok("!! no eligible champion reads 'NO ELIGIBLE CHAMPION: the family IS rule-low06', and every search is tagged NOT ELIGIBLE", /0 of 16 searches eligible; NO ELIGIBLE CHAMPION: the family IS rule-low06/.test(none[1]) && none.filter((l) => /NOT ELIGIBLE$/.test(l)).length === 16);
    const best = S.reportLines(full().map((r) => (r.index === 9 ? { ...r, heldOut: 0.95 } : r.index === 11 ? { ...r, heldOut: 0.99, poolCrashed: 1 } : r)));
    ok("!! the champion is the best held-out of the ELIGIBLE (k 9 at 0.95; k 11 at 0.99 crushed a pool dive and is out and tagged)", /champion k 9: train 0.9000, held-out 0.9500/.test(best[1]) && best.filter((l) => /NOT ELIGIBLE$/.test(l)).length === 1 && /^      k 11: .*NOT ELIGIBLE$/.test(best[9]) && /15 of 16 searches eligible/.test(best[1]));
    ok("!! no records reads 'no records' after the checks", J(S.reportLines([]).slice(1)) === J(["  b64 no records"]) && /^CHECK FAILED/.test(S.reportLines([])[0]));
}

sec("8. THE COMMAND");
{
    const run = (argv) => { try { return S.parseArgs(argv); } catch (e) { return e.message; } };
    ok("!! the first word must be run or report; options are checked by name and value; there is no --mix", /must be run or report/.test(run([])) && /must be run or report/.test(run(["go"])) && /unknown option "--nope" \(known for run: --specs, --out, --workers, --runs, --iters, --sigma, --maxK, --prune-budget, --one, --smoke, --quiet\)/.test(run(["run", "--nope"])) && /unknown option "--workers" \(known for report: --in, --allow-smoke\)/.test(run(["report", "--workers", "2"])) && /unknown option "--mix"/.test(run(["run", "--mix", "far-both", "--specs", "all", "--out", "f"])) && /unexpected argument "x"/.test(run(["run", "x"])) && /--specs needs a value/.test(run(["run", "--specs"])) && /--specs needs a value/.test(run(["run", "--specs", "--out", "f"])) && /needs a number/.test(run(["run", "--iters", "many"])));
    ok("!! run needs --specs (or --one) and --out (not for --one); report needs --in and reads --allow-smoke", /run needs --specs/.test(run(["run", "--out", "f"])) && /run needs --out/.test(run(["run", "--specs", "all"])) && typeof run(["run", "--one", "plain:4"]) === "object" && /report needs --in/.test(run(["report"])) && run(["report", "--in", "f"]).in === "f" && run(["report", "--in", "f", "--allow-smoke"]).allowSmoke === true && run(["report", "--in", "f"]).allowSmoke === false && run(["report", "--in", "f"]).cmd === "report");
    const d = run(["run", "--specs", "all", "--out", "f"]);
    ok("!! the defaults are the registered recipe WITH 20 runs, one worker, not smoke, not quiet, no --one", d.cmd === "run" && d.workers === 1 && d.smoke === false && d.quiet === false && J(d.recipe) === J({ runs: 20, iters: 300, sigma: 0.3, maxK: 4, pruneBudget: 60 }) && d.out === "f" && d.one === null && d.specs === "all");
    const e = run(["run", "--specs", "plain:4", "--out", "f", "--workers", "3", "--runs", "20", "--iters", "5", "--sigma", "0.1", "--maxK", "2", "--prune-budget", "0", "--smoke", "--quiet"]);
    ok("!! every option is read: workers 3, runs 20, iters 5, sigma 0.1, maxK 2, prune budget 0 (zero is allowed), smoke, quiet; --one is a spec and is the specs", e.workers === 3 && e.recipe.runs === 20 && e.recipe.iters === 5 && e.recipe.sigma === 0.1 && e.recipe.maxK === 2 && e.recipe.pruneBudget === 0 && e.smoke === true && e.quiet === true && run(["run", "--one", "plain:6"]).specs === "plain:6" && run(["run", "--one", "plain:6"]).one === "plain:6" && run(["run", "--one", "plain:6"]).out === null);
    const base = ["run", "--specs", "all", "--out", "f"];
    ok("!! the numbers are checked: workers, runs, iters and maxK whole and at least 1; sigma above 0; prune budget a whole number of 0 or more; specs past the recipe refused; --one takes one spec and a plain 4 to 19", /--workers must be a whole number of 1 or more, got 0/.test(run([...base, "--workers", "0"])) && /--runs must be a whole number/.test(run([...base, "--runs", "1.5"])) && /--iters must be a whole number/.test(run([...base, "--iters", "0"])) && /--maxK must be a whole number/.test(run([...base, "--maxK", "0"])) && /--sigma must be above 0, got 0/.test(run([...base, "--sigma", "0"])) && /--prune-budget must be a whole number of 0 or more, got -1/.test(run([...base, "--prune-budget", "-1"])) && /past the recipe/.test(run(["run", "--specs", "plain:19", "--out", "f", "--runs", "19"])) && /--one takes a single spec/.test(run(["run", "--one", "plain:4-5"])) && /outside plain:4 to plain:19/.test(run(["run", "--one", "plain:2"])));

    const mem = (files = {}) => { const fsx = { ...files }, o = { out: [], err: [], ran: [], spawned: [], files: fsx }; return Object.assign(o, { io: { out: (m) => o.out.push(m), err: (m) => o.err.push(m), readFile: (f) => { if (!(f in fsx)) throw new Error("ENOENT " + f); return fsx[f]; }, appendFile: (f, t) => { fsx[f] = (fsx[f] || "") + t; }, exists: (f) => f in fsx, spawner: async (s) => { o.spawned.push(`${s.family}:${s.index}`); return rec(s.index); }, runner: (s, opts, lg) => { o.ran.push(`${s.family}:${s.index}` + (opts.smoke ? "s" : "")); lg("runner log"); return rec(s.index, { smoke: !!opts.smoke, recipe: { ...opts.recipe } }); } } }); };
    const lines = (m, f) => (m.files[f] || "").trim().split("\n").filter(Boolean);
    const m1 = mem(), code1 = await S.command(["run", "--specs", "plain:4-6", "--out", "o.jsonl"], m1.io);
    ok("!! `run` trains each spec once and APPENDS one JSON line a finished search; the ledger is printed at the end (exit 0); with one worker nothing goes to the spawner", code1 === 0 && J(m1.ran) === J(["plain:4", "plain:5", "plain:6"]) && lines(m1, "o.jsonl").map((l) => JSON.parse(l).spec).join() === "plain:4,plain:5,plain:6" && m1.out.some((l) => /^CHECK FAILED/.test(l)) && m1.out.some((l) => /^\[trainPlainSize\] b64: 3 searches, 0 already in o\.jsonl, 3 to run; 1 worker\(s\); recipe 20 x 300$/.test(l)) && m1.out.filter((l) => /^\[trainPlainSize\] plain:\d+ done$/.test(l)).length === 3 && m1.out.includes("runner log") && m1.spawned.length === 0);
    const code2 = await S.command(["run", "--specs", "plain:4-7", "--out", "o.jsonl"], m1.io);
    ok("!! `run` RESUMES: the specs already in the file are not run again (only plain:7 is), and the file grows by that one line", code2 === 0 && J(m1.ran.slice(3)) === J(["plain:7"]) && lines(m1, "o.jsonl").length === 4 && m1.out.some((l) => /4 searches, 3 already in o\.jsonl, 1 to run/.test(l)));
    const refuse = async (files, argv, re) => { const m = mem(files), c = await S.command(argv, m.io); return c === 1 && m.ran.length === 0 && m.err.some((l) => re.test(l)) && lines(m, "o.jsonl").length === Object.keys(files).length; };
    const runArgs = ["run", "--specs", "plain:5", "--out", "o.jsonl"];
    ok("!! a file is NOT mixed with a run of another arm, another recipe or smoke records (refused, exit 1, nothing run, nothing appended), each by name; round 13's FB ledger is another arm", await refuse({ "o.jsonl": J(rec(4, { arm: "fb" })) + "\n" }, runArgs, /1 record\(s\) of another arm, another recipe or a smoke run \(plain:4\).*use another --out/) && await refuse({ "o.jsonl": J(rec(4, { arm: undefined, trainSeeds: [1, 8], trainDives: 16 })) + "\n" }, runArgs, /another arm, another recipe or a smoke run/) && await refuse({ "o.jsonl": J(rec(4, { smoke: true })) + "\n" }, runArgs, /another arm, another recipe or a smoke run/) && await refuse({ "o.jsonl": J(rec(4)) + "\n" }, [...runArgs, "--smoke"], /another recipe or a smoke run/));
    const diffs = [{ runs: 19 }, { iters: 100 }, { sigma: 0.5 }, { maxK: 3 }, { pruneBudget: 30 }], refused = [];
    for (const d of diffs) refused.push(await refuse({ "o.jsonl": J(rec(4, { recipe: { ...S.RECIPE, runs: 20, ...d } })) + "\n" }, runArgs, /another recipe/));
    ok("!! a file is refused as another recipe for EACH of the five recipe fields alone: the runs (19), the iterations (100), the sigma (0.5), the weights a child (3) and the prune budget (30)", refused.length === 5 && refused.every(Boolean), J(refused));
    const m4 = mem({ "o.jsonl": "{not json\n" }), code4 = await S.command(runArgs, m4.io);
    ok("!! a results file that is not JSON stops the run with the module's name (exit 1, nothing run)", code4 === 1 && m4.ran.length === 0 && m4.err.some((l) => /^trainPlainSize: /.test(l)));
    const m5 = mem(), spawned = [], code5 = await S.command(["run", "--specs", "plain:4-9", "--out", "o.jsonl", "--workers", "3", "--smoke"], { ...m5.io, spawner: async (s) => { spawned.push(S.specName(s)); return rec(s.index, { smoke: true, recipe: { ...S.RECIPE, runs: 20 } }); } });
    ok("!! with more than one worker each search goes to the spawner (the injected one) and none to the runner; the lines are appended whole", code5 === 0 && J(spawned.slice().sort()) === J(["plain:4", "plain:5", "plain:6", "plain:7", "plain:8", "plain:9"]) && m5.ran.length === 0 && lines(m5, "o.jsonl").length === 6);
    const m6 = mem(), code6 = await S.command(["run", "--specs", "plain:4-6", "--out", "o.jsonl", "--workers", "2"], { ...m6.io, spawner: async (s) => { if (s.index === 5) throw new Error("child died"); return rec(s.index); } });
    ok("!! a failed search stops the run with exit 1, says so with the resume hint, and the searches finished before it stay in the file", code6 === 1 && m6.err.some((l) => /^trainPlainSize: child died \(the records finished so far are in o\.jsonl; run the same command again to resume\)$/.test(l)) && lines(m6, "o.jsonl").length >= 1 && lines(m6, "o.jsonl").length <= 2);
    const m7 = mem(), code7 = await S.command(["run", "--one", "plain:11", "--quiet"], m7.io);
    ok("!! `--one` prints one RESULT line (JSON) and writes no file; --quiet silences the log", code7 === 0 && m7.out.length === 1 && m7.out[0].startsWith("RESULT ") && JSON.parse(m7.out[0].slice(7)).spec === "plain:11" && Object.keys(m7.files).length === 0 && m7.err.length === 0 && !m7.out.includes("runner log"));
    const m8 = mem({ "l.jsonl": full().map((r) => J(r)).join("\n") + "\n" }), code8 = await S.command(["report", "--in", "l.jsonl"], m8.io);
    ok("!! `report` prints the ledger of the file (exit 0) and runs nothing", code8 === 0 && m8.ran.length === 0 && /^checks: sixteen plain searches/.test(m8.out[0]) && m8.out.length === 18);
    const rep = async (files, argv) => { const m = mem(files), c = await S.command(argv, m.io); return { c, m }; };
    const r1 = await rep({}, ["report", "--in", "l.jsonl"]), r2 = await rep({ "l.jsonl": "" }, ["report", "--in", "l.jsonl"]), r3 = await rep({ "l.jsonl": J(rec(4, { smoke: true })) + "\n" }, ["report", "--in", "l.jsonl"]), r4 = await rep({ "l.jsonl": J(rec(4, { smoke: true })) + "\n" }, ["report", "--in", "l.jsonl", "--allow-smoke"]);
    ok("!! `report` refuses a missing file and an empty one (exit 1), refuses smoke records unless --allow-smoke, and a bad argument is exit 2 with the module's name", r1.c === 1 && /^trainPlainSize: ENOENT l\.jsonl$/.test(r1.m.err[0]) && r2.c === 1 && /has no records/.test(r2.m.err[0]) && r3.c === 1 && /holds smoke records.*--allow-smoke/.test(r3.m.err[0]) && r4.c === 0 && /smoke record/.test(r4.m.out.join("|")) && (await rep({}, ["go"])).c === 2 && /^trainPlainSize: the first word must be run or report/.test((await rep({}, ["go"])).m.err[0]));
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "psize-"));
    try {
        const f = path.join(tmp, "led.jsonl"); fs.writeFileSync(f, full().map((r) => J(r)).join("\n") + "\n");
        const lg = []; const c9 = await S.command(["report", "--in", f], { out: (m) => lg.push(m) });
        ok("!! the default file handling reads a real file by its path (and the defaults for output go to the console, here replaced)", c9 === 0 && /^checks: sixteen plain searches .*the b64 arm/.test(lg[0]) && lg.length === 18);
        const child = spawnSync(process.execPath, [path.join(HERE, "trainPlainSizeCmd.mjs"), "run", "--one", "plain:4", "--smoke", "--iters", "1", "--prune-budget", "1", "--quiet"], { cwd: ENG, encoding: "utf8", timeout: 120000 });
        const line = (child.stdout || "").split("\n").find((l) => l.startsWith("RESULT ")), got = line ? JSON.parse(line.slice(7)) : null;
        ok("!! the command line as a child process: `run --one` trains one smoke search and prints its RESULT with the arm marks (exit 0); a bad word exits 2 with the message on stderr", child.status === 0 && got && got.spec === "plain:4" && got.arm === "b64" && got.smoke === true && got.trainDives === 8 && got.weights.length === 2443 && spawnSync(process.execPath, [path.join(HERE, "trainPlainSizeCmd.mjs"), "fly"], { cwd: ENG, encoding: "utf8" }).status === 2, `status ${child.status}; ${String(child.stderr).slice(0, 120)}`);
        const rc = await S.runChild({ family: "plain", index: 4 }, { smoke: true, recipe: { runs: 20, iters: 1, sigma: 0.3, maxK: 4, pruneBudget: 1 } });
        ok("!! runChild runs the command with --one and returns the record (the same spec, seed and arm as the line above)", rc.spec === "plain:4" && rc.seed === 96524 && rc.arm === "b64" && rc.smoke === true && J(rc.recipe) === J({ runs: 20, iters: 1, sigma: 0.3, maxK: 4, pruneBudget: 1 }));
        const noRes = path.join(tmp, "nores.mjs"), badRes = path.join(tmp, "badres.mjs"); fs.writeFileSync(noRes, "console.log('nothing');\n"); fs.writeFileSync(badRes, "console.log('RESULT {nope');\n");
        const o3 = { smoke: false, recipe: { runs: 20, iters: 1, sigma: 0.3, maxK: 4, pruneBudget: 1 } };
        const rej = async (script, re) => { try { await S.runChild({ family: "plain", index: 4 }, o3, script); return false; } catch (err) { return re.test(err.message); } };
        ok("!! runChild refuses a child that ends with no RESULT line and one whose RESULT is not JSON, each by name", await rej(noRes, /^child for plain:4 ended with 0 and no RESULT$/) && await rej(badRes, /^child for plain:4 printed a RESULT that is not JSON/));
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
    ok("!! importing the command runs nothing and sets no exit code", (() => { const s = spawnSync(process.execPath, ["--input-type=module", "-e", `const X = await import(${J("file://" + path.join(HERE, "trainPlainSize.mjs"))}); console.log(typeof X.command, process.exitCode === undefined)`], { cwd: ENG, encoding: "utf8" }); return s.status === 0 && s.stdout.trim() === "function true"; })());
}

console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
finished = true;
process.exit(fails ? 1 : 0);
