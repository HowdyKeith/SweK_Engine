// WebGLEngine/tools/ship/trainPlainScale-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/trainPlainScale-selfcheck.mjs      (about 1 minute: the real searches of section 5 and the child processes of section 8 are most of it)
//
// THE GATE OF tools/ship/trainPlainScale.mjs (+ trainPlainScaleCmd.mjs): the training of round 15 (sixteen plain-net searches on a 32-dive far-and-both training set, arm b32, and sixteen on 256 dives, arm b256, nothing else changed from round 14's 64-dive arm or round 13's 16-dive FB arm), registered in brain/PLAIN_SCALE_WIP.md before it was written. Nothing here trains a search for real except throwaway ones (sections 5 and 8): the rest is a stub search and an in-memory file system. Every row that is about an arm runs for BOTH arms.
//   1  THE CONSTANTS   the family, the runs, the first and last index, the two arms (frozen: size, mix, kinds, new-seed range, ledger), the seed ranges of an arm (frozen), the recipe imported from the needs series, the registration's words and numbers, the command file's orientation step.
//   2  THE SET         each arm's dives against a construction made here (far then both; seeds 1 to 8 and then 300001 up inside a kind), the four sets NESTED (FB16 inside b32 inside round 14's 64 inside b256, kind by kind and in order), the new ones in no other set of the survey task and in no registered block (including this round's own 320001 to 339600), smoke shrinks every set, the held-out and pool left alone.
//   3  THE SPECS       round 13's: `all` is plain:4 to plain:19, lists and ranges, the refusals by name, the seed of spec k is 96520 + k.
//   4  ONE SEARCH      on a stub search: it is handed the arm's sets (train replaced, held-out and pool the old ones), the recipe and smoke; the record is the stub's plus the arm, mix, kinds, the two seed ranges and the dive count.
//   5  THE START       one REAL search per arm at a throwaway recipe: b32 on the full sets (the START is rule-low06's on its own 32-dive train set, worked out here, on the four-kind held-out and pool, equal to the old plain ledger's, round 13's FB ledger's and round 14's B64 ledger's), b256 on the SMOKE sets (every eighth dive; one evaluation of all 256 dives takes about 15 s and the arm wiring is also pinned by section 4), 2,443 weights, the seed of the old family.
//   6  THE CHECKS      a good ledger passes; every failure by name (a search missing or twice, another family, a seed, a recipe, a START that disagrees, weights that do not fit, a record not marked as this arm for each of its five marks, the other arm's records, round 13's and 14's ledgers, a smoke record).
//   7  THE LEDGER      the checks line or CHECK FAILED first, the champion by the old rule, the gain of each search, NOT ELIGIBLE tags, no records.
//   8  THE COMMAND     parseArgs (--arm required and checked, refusals, defaults, every option), `run` appends one line a search, resumes, refuses a file of another arm, recipe or smoke records, uses workers through the spawner, reports a failed search with the resume hint, `--one`, `report`, a real file, the command line as a child process for each arm.
// NOT CHECKED, said plainly: that a full-recipe search finds anything (that is the experiment); that four processes at once give the same records as one (the seeds are per job and nothing is shared, but no row races them); that a 256-dive search finishes in the planned time (a planning figure in the registration, not a claim).
//
// SABOTAGE LOG: not yet run (this header is rewritten after the sweep).
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as T from "../../brain/needsTask.mjs";
import * as U from "../../brain/tunedRule.mjs";
import * as SV from "../../brain/surveySeat.mjs";
import * as S from "./trainPlainScale.mjs";
import * as S64 from "./trainPlainSize.mjs";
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
console.log("trainPlainScale-selfcheck -- the training of round 15\n");

const id = (s) => `${s.kind}:${s.seed}`;
const baseSeeds = [1, 2, 3, 4, 5, 6, 7, 8];
// what the registration says of the two arms, written out here and not read from the module
const AD = { b32: { size: 32, per: 16, nNew: 8, newTo: 300008, out: "brain/plainScale32.jsonl" }, b256: { size: 256, per: 128, nNew: 120, newTo: 300120, out: "brain/plainScale256.jsonl" } };
const NAMES = ["b32", "b256"];
const expectSet = (n) => ["far", "both"].flatMap((k) => [...baseSeeds, ...Array.from({ length: AD[n].nNew }, (_, i) => 300001 + i)].map((s) => `${k}:${s}`));
const marksRe = (n) => new RegExp(`a record not marked as the ${n} arm \\(the far-both mix, seeds 1 to 8 and 300001 to ${AD[n].newTo}, ${AD[n].size} dives\\)`);

sec("1. THE CONSTANTS");
{
    const reg = fs.readFileSync(path.join(ENG, "brain/PLAIN_SCALE_WIP.md"), "utf8").split(/^## \d+\. RESULT/m)[0];   // the REGISTRATION only: a RESULT section appended later quotes the same words again
    ok("!! the family is plain, 20 runs, the searches 4 to 19; the family, runs and range are round 13's (imported, not copied)", S.FAMILY === "plain" && S.RUNS === 20 && S.FIRST === 4 && S.LAST === 19 && S.FAMILY === M.FAMILY && S.RUNS === M.RUNS && S.FIRST === M.FIRST && S.LAST === M.LAST);
    ok("!! the base seeds 1 to 8 are round 13's (the same frozen object)", S.BASE_SEEDS === M.TRAIN_SEEDS && J(S.BASE_SEEDS) === J({ from: 1, to: 8 }));
    ok("!! the arms, frozen: b32 (32 dives, new seeds 300001 to 300008, ledger brain/plainScale32.jsonl) and b256 (256 dives, 300001 to 300120, brain/plainScale256.jsonl), each on the far-both mix with round 13's kinds (far and both) and nothing else in the table", Object.isFrozen(S.ARMS) && J(Object.keys(S.ARMS)) === J(NAMES) && NAMES.every((n) => Object.isFrozen(S.ARMS[n]) && Object.isFrozen(S.ARMS[n].newSeeds) && J(S.ARMS[n]) === J({ name: n, size: AD[n].size, mix: "far-both", kinds: ["far", "both"], newSeeds: { from: 300001, to: AD[n].newTo }, out: AD[n].out }) && S.ARMS[n].kinds === M.MIXES["far-both"].kinds));
    ok("!! the seed ranges of an arm are the base [1, 8] and the arm's new range, frozen: [[1, 8], [300001, 300008]] and [[1, 8], [300001, 300120]]", NAMES.every((n) => { const r = S.seedRangesOf(S.ARMS[n]); return Object.isFrozen(r) && r.every(Object.isFrozen) && J(r) === J([[1, 8], [300001, AD[n].newTo]]); }));
    ok("!! armOf returns the arm of its name and refuses everything else by name: round 14's b64, a wrong case, nothing, a number, an inherited name", S.armOf("b32") === S.ARMS.b32 && S.armOf("b256") === S.ARMS.b256 && ["b64", "B32", "", "toString", "__proto__"].every((x) => throwsWith(() => S.armOf(x), /^--arm must be one of b32 or b256, got /)) && throwsWith(() => S.armOf(undefined), /^--arm must be one of b32 or b256, got undefined/) && throwsWith(() => S.armOf(32), /got 32/) && throwsWith(() => S.armOf(["b32"]), /^--arm must be one of b32 or b256, got \["b32"\]/));
    ok("!! the recipe is the needs series' (300 children, sigma 0.3, up to 4 weights, prune budget 60), imported and not copied; the spec name and the spec parser are round 13's", J(S.RECIPE) === J(D.RECIPE) && S.RECIPE === D.RECIPE && S.specName === M.specName && S.parseSpecs === M.parseSpecs && S.specName({ family: "plain", index: 7 }) === "plain:7");
    ok("!! the registration carries what this module implements: both ledgers, the two sets, the nesting, plain:4 to plain:19, the search seeds 96524 to 96539, runs 20, the 16 dives of FB, the block seeds 320001 + 600 s and 330001 + 600 s", ["brain/plainScale32.jsonl", "brain/plainScale256.jsonl", "32 dives, 16 of far then 16 of both", "seeds 300001 to 300008 of far and of both", "256 dives: seeds 1 to 8 and 300001 to 300120 of far and of both, 128 of each", "FB16 inside B32 inside B64 inside B256", "96524 to 96539", "`plain:4` to `plain:19`", "`--runs 20`", "320001 + 600 s", "330001 + 600 s", "60 evaluations", "far first, the seeds ascending inside a kind"].every((w) => reg.includes(w)) && /^## 3\. The questions/m.test(reg));
    const cmd = fs.readFileSync(path.join(HERE, "trainPlainScaleCmd.mjs"), "utf8");
    ok("!! the command file sets the first-order orientation step BEFORE it imports the module, and runs `command` on the process arguments", /import \{ setOrientationDefault \} from "\.\.\/\.\.\/physics\/mechanics\/rigidBody6dof\.mjs";/.test(cmd) && cmd.indexOf('setOrientationDefault("euler");') > cmd.indexOf("import { setOrientationDefault }") && cmd.indexOf('setOrientationDefault("euler");') < cmd.indexOf('await import("./trainPlainScale.mjs")') && /process\.exitCode = await command\(process\.argv\.slice\(2\)\);/.test(cmd));
}

sec("2. THE SET");
const sets0 = setsOf(), others = [...Object.values(sets0).flat(), ...T.TRAIN_SET, ...T.HELD_OUT_SET, ...T.AUDIT_SET, ...T.BASELINE_SET].map(id);
{
    const fb = M.trainSetOf("far-both"), t64 = S64.trainSetOf();
    for (const n of NAMES) {
        const t = S.trainSetOf(S.ARMS[n]), a = AD[n];
        ok(`!! ${n}: the training set is ${a.size} dives: far then both, inside a kind seeds 1 to 8 and then 300001 to ${a.newTo}, each the task's own scenario for that seed and kind, none of plain or deep (${a.per} and ${a.per})`, t.length === a.size && J(t.map(id)) === J(expectSet(n)) && t.every((s) => J(s) === J(T.scenario(s.seed, s.kind))) && t.filter((s) => s.kind === "far").length === a.per && t.filter((s) => s.kind === "both").length === a.per && t.every((s) => s.kind === "far" || s.kind === "both"));
        ok(`!! ${n}: round 13's FB set (16 dives) is inside it, each dive the same: the first 8 of the far dives and the first 8 of the both dives`, fb.length === 16 && fb.every((d) => t.some((s) => J(s) === J(d))) && J(t.slice(0, 8)) === J(fb.slice(0, 8)) && J(t.slice(a.per, a.per + 8)) === J(fb.slice(8, 16)) && t.filter((s) => s.seed <= 8).length === 16);
        const fresh = t.filter((s) => s.seed > 8);
        ok(`!! ${n}: the ${a.size - 16} new dives are in no other set of the survey task (the old train, held-out, pool, audits, reserve, baseline) and are ${a.nNew} of each kind`, fresh.length === a.size - 16 && fresh.filter((s) => s.kind === "far").length === a.nNew && fresh.every((s) => !others.includes(id(s))) && others.length > 200);
        ok(`!! ${n}: the dives' seeds lie outside every block of the series: round 11's 70001 to 79200, round 13's 130001 to 149200, round 14's 310001 to 319600 and this round's registered 320001 to 339600; and the held-out (11 to 20) and pool (21 to 32) seeds are not among them`, t.every((s) => !(s.seed >= 70001 && s.seed <= 79200) && !(s.seed >= 130001 && s.seed <= 149200) && !(s.seed >= 310001 && s.seed <= 339600) && !(s.seed >= 11 && s.seed <= 32)));
        ok(`!! ${n}: the set is frozen and the same every time it is asked for`, Object.isFrozen(t) && J(S.trainSetOf(S.ARMS[n])) === J(t));
        const s1 = S.setsOfArm(S.ARMS[n]);
        ok(`!! ${n}: setsOfArm replaces the train set and nothing else: the held-out (seeds 11 to 20 of four kinds, 40 dives), the pool (seeds 21 to 32, 48), the audits and the reserve are the old sets, the same dives`, J(s1.train.map(id)) === J(t.map(id)) && ["heldOut", "pool", "audit", "audit2", "reserve"].every((k) => J(s1[k]) === J(sets0[k])) && s1.heldOut.length === 40 && s1.pool.length === 48);
        const sm = S.setsOfArm(S.ARMS[n], { smoke: true }), smo = setsOf({ smoke: true });
        ok(`!! ${n}: smoke shrinks every set to every eighth dive: the train set to ${a.size / 8} dives (the 1st, 9th, 17th and so on), the others as setsOf does`, sm.train.length === a.size / 8 && J(sm.train.map(id)) === J(Array.from({ length: a.size / 8 }, (_, i) => id(t[8 * i]))) && ["heldOut", "pool"].every((k) => J(sm[k]) === J(smo[k])));
    }
    const i16 = fb.map(id), i32 = S.trainSetOf(S.ARMS.b32).map(id), i64 = t64.map(id), i256 = S.trainSetOf(S.ARMS.b256).map(id);
    const inside = (small, big) => small.every((x) => big.includes(x)) && ["far", "both"].every((k) => J(small.filter((x) => x.startsWith(k))) === J(big.filter((x) => x.startsWith(k)).slice(0, small.filter((y) => y.startsWith(k)).length)));
    ok("!! the four sets are NESTED, kind by kind and in order: round 13's 16 (FB) inside the 32 inside round 14's 64 inside the 256, each the first dives of the next in each kind (round 14's 64 are the sets of its own module, not a copy)", i16.length === 16 && i32.length === 32 && i64.length === 64 && i256.length === 256 && inside(i16, i32) && inside(i32, i64) && inside(i64, i256) && inside(i16, i256) && new Set(i256).size === 256);
}

sec("3. THE SPECS (round 13's parser, used as it is)");
{
    const all = S.parseSpecs("all");
    ok("!! 'all' is plain:4 to plain:19, sixteen specs in order; a list and a range read; both ends allowed", all.length === 16 && all.every((s, i) => s.family === "plain" && s.index === 4 + i) && J(S.parseSpecs(" plain:5 , plain:8-10 ").map(S.specName)) === J(["plain:5", "plain:8", "plain:9", "plain:10"]) && S.parseSpecs("plain:4-19").length === 16);
    ok("!! the refusals are by name: another family, below 4, above 19, a name twice, past the recipe's runs", throwsWith(() => S.parseSpecs("cx:5"), /cx:5 is not a plain search/) && throwsWith(() => S.parseSpecs("plain:3"), /plain:3 is outside plain:4 to plain:19/) && throwsWith(() => S.parseSpecs("plain:20"), /past the recipe/) && throwsWith(() => S.parseSpecs("plain:5,plain:4-6"), /plain:5 is named twice/));
    ok("!! the search seed of spec k is the old plain family's, 96520 + k (so the old, FB, b64, b32 and b256 searches share their seeds)", D.seedOf({ family: "plain", index: 4 }) === 96524 && D.seedOf({ family: "plain", index: 19 }) === 96539 && all.every((s) => D.seedOf(s) === 96520 + s.index));
}

const rec = (n, k, over = {}) => ({ spec: `plain:${k}`, family: "plain", index: k, seed: 96520 + k, smoke: false, recipe: { ...S.RECIPE, runs: 20 }, weightCount: 3, trainScore: 0.9, improved: 1, neutral: 2, moved: 5, kept: 2, pruneEvals: 7, heldOut: 0.88, poolCrashed: 0, start: { train: 0.87, heldOut: 0.884, poolCrashed: 0 }, weights: [0.1, 0.2, 0.3], arm: n, mix: "far-both", trainKinds: ["far", "both"], trainSeeds: [[1, 8], [300001, AD[n].newTo]], trainDives: AD[n].size, ...over });
const full = (n) => Array.from({ length: 16 }, (_, i) => rec(n, 4 + i));

sec("4. ONE SEARCH (a stub search)");
{
    for (const n of NAMES) {
        const arm = S.ARMS[n], a = AD[n], calls = [], stub = (spec, opts, log) => { calls.push({ spec, opts }); log("stub says hello"); return { spec: S.specName(spec), family: spec.family, index: spec.index, seed: 96520 + spec.index, smoke: !!opts.smoke, recipe: { ...S.RECIPE, ...(opts.recipe || {}) }, weightCount: 3, weights: [1, 2, 3], heldOut: 0.5 }; };
        const logs = [], r = S.runScaleSearch(arm, { family: "plain", index: 7 }, { search: stub, recipe: { iters: 3, runs: 20 } }, (m) => logs.push(m)), c = calls[0];
        ok(`!! ${n}: the search is handed the spec, the recipe, smoke false and the arm's sets: the train set replaced (the ${a.size} dives), the held-out and pool the old ones; the seam is not passed on`, calls.length === 1 && c.spec.index === 7 && J(c.opts.recipe) === J({ iters: 3, runs: 20 }) && c.opts.smoke === false && J(c.opts.sets.train.map(id)) === J(expectSet(n)) && J(c.opts.sets.heldOut) === J(setsOf().heldOut) && J(c.opts.sets.pool) === J(setsOf().pool) && !("search" in c.opts));
        ok(`!! ${n}: the record is the search's record, whole, plus arm ${n}, mix far-both, the kinds, the two seed ranges and trainDives ${a.size}; the log is passed through`, r.spec === "plain:7" && r.heldOut === 0.5 && J(r.weights) === J([1, 2, 3]) && r.arm === n && r.mix === "far-both" && J(r.trainKinds) === J(["far", "both"]) && J(r.trainSeeds) === J([[1, 8], [300001, a.newTo]]) && r.trainDives === a.size && J(logs) === J(["stub says hello"]));
        const sr = S.runScaleSearch(arm, { family: "plain", index: 4 }, { search: stub, smoke: true }, () => {});
        ok(`!! ${n}: smoke goes through and shrinks the sets to every eighth dive: the record says smoke and ${a.size / 8} dives`, sr.smoke === true && sr.trainDives === a.size / 8 && calls[1].opts.smoke === true && calls[1].opts.sets.train.length === a.size / 8 && calls[1].opts.sets.heldOut.length === setsOf({ smoke: true }).heldOut.length);
        const own = { train: [T.scenario(1, "far"), T.scenario(2, "far"), T.scenario(3, "far")], heldOut: [], pool: [] }, orr = S.runScaleSearch(arm, { family: "plain", index: 5 }, { search: stub, sets: own }, () => {});
        ok(`!! ${n}: sets handed in are used as they are (the gate's seam) and trainDives counts the train set that was used`, calls[2].opts.sets === own && orr.trainDives === 3);
    }
    ok("!! with no stub the search is trainDecisionCircuit's runSearch (the default seam), not a copy", (() => { let got = null; try { S.runScaleSearch(S.ARMS.b32, { family: "plain", index: 4 }, { recipe: { iters: 1, pruneBudget: 1 }, smoke: true, policy: { handWeights: () => { got = "hand"; throw new Error("stop"); } } }, () => {}); } catch (e) { return got === "hand" && /stop/.test(e.message); } return false; })());
}

sec("5. THE START (one real search per arm at a throwaway recipe: b32 on the full sets, b256 on the smoke sets, because one evaluation of 256 dives takes about 15 s)");
{
    const rule = T.flyDecision(U.tunedSeat(SV.SURVEY_ROUND33, U.WIDE_BOUNDS)), gauge = { gauge: T.GAUGE };
    const oldStart = readRecords(fs.readFileSync(path.join(ENG, "brain/plainFamilyTrainingPlain.jsonl"), "utf8"))[0].start, fbStart = readRecords(fs.readFileSync(path.join(ENG, "brain/plainMixFarBoth.jsonl"), "utf8"))[0].start, b64Start = readRecords(fs.readFileSync(path.join(ENG, "brain/plainSize64.jsonl"), "utf8"))[0].start;
    const wantHeld = T.evaluate(rule, sets0.heldOut, gauge).score, wantPool = T.evaluate(rule, sets0.pool, gauge).crashed, a16 = T.evaluate(rule, M.trainSetOf("far-both"), gauge).score;
    {
        const a = AD.b32, want = T.evaluate(rule, S.trainSetOf(S.ARMS.b32), gauge).score, r = S.runScaleSearch(S.ARMS.b32, { family: "plain", index: 4 }, { recipe: { iters: 1, pruneBudget: 1 } }, () => {});
        ok(`!! b32: the START is rule-low06 on the ${a.size}-dive train set (${want.toFixed(4)}), on the four-kind held-out (${wantHeld.toFixed(4)}) and pool (${wantPool} crushed); the held-out and pool numbers equal the old plain ledger's START, round 13's FB ledger's and round 14's B64 ledger's; 2,443 weights; seed 96524; the arm marks`, r.start.train === want && r.start.heldOut === wantHeld && r.start.poolCrashed === wantPool && r.start.heldOut === oldStart.heldOut && r.start.poolCrashed === oldStart.poolCrashed && r.start.heldOut === fbStart.heldOut && r.start.poolCrashed === fbStart.poolCrashed && r.start.heldOut === b64Start.heldOut && r.start.poolCrashed === b64Start.poolCrashed && r.weightCount === 2443 && r.weights.length === 2443 && r.seed === 96524 && r.arm === "b32" && r.trainDives === a.size && r.smoke === false && J(r.recipe) === J({ ...S.RECIPE, iters: 1, pruneBudget: 1 }), `${r.start.train} vs ${want}; held ${r.start.heldOut} vs ${wantHeld}`);
        ok("!! b32: the rule scores differently on its 32-dive set than on round 13's 16-dive FB set and round 14's 64-dive set (so the fitness the search reaches for really is this arm's set), and the ledgers' starts are those sets' scores", want !== a16 && want !== b64Start.train && fbStart.train === a16, `${want.toFixed(4)} vs 16: ${a16.toFixed(4)} (FB ledger start ${fbStart.train}), 64: ${b64Start.train}`);
    }
    {
        const sm = S.setsOfArm(S.ARMS.b256, { smoke: true }), smo = setsOf({ smoke: true }), want = T.evaluate(rule, sm.train, gauge).score, wantH = T.evaluate(rule, smo.heldOut, gauge).score, wantP = T.evaluate(rule, smo.pool, gauge).crashed, full256 = S.trainSetOf(S.ARMS.b256);
        const r = S.runScaleSearch(S.ARMS.b256, { family: "plain", index: 4 }, { recipe: { iters: 1, pruneBudget: 1 }, smoke: true }, () => {});
        ok(`!! b256 (smoke sets): the START is rule-low06 on every eighth of the 256 dives (${want.toFixed(4)}, 32 dives), on the smoke held-out (${wantH.toFixed(4)}) and pool (${wantP} crushed); 2,443 weights; seed 96524; the arm marks and 32 dives`, r.start.train === want && r.start.heldOut === wantH && r.start.poolCrashed === wantP && r.weightCount === 2443 && r.weights.length === 2443 && r.seed === 96524 && r.arm === "b256" && r.trainDives === 32 && r.smoke === true && J(r.recipe) === J({ ...S.RECIPE, iters: 1, pruneBudget: 1 }) && J(sm.train.map(id)) === J(full256.filter((_, i) => i % 8 === 0).map(id)), `${r.start.train} vs ${want}`);
    }
}

sec("6. THE CHECKS");
{
    for (const n of NAMES) {
        const C = (r) => S.checksOf(r, S.ARMS[n]), F = () => full(n), mk = marksRe(n), a = AD[n];
        ok(`!! ${n}: sixteen searches, plain:4 to plain:19 once each, the registered recipe, one start, the weights fit, every record marked: no failure`, C(F()).length === 0);
        const rev = F().reverse(), shuf = F().sort((p, q) => ((p.index * 7) % 16) - ((q.index * 7) % 16));
        ok(`!! ${n}: the order of the lines does not matter: a ledger written backwards and one in a scrambled order pass every check, and the report lists the searches in index order`, rev[0].index === 19 && C(rev).length === 0 && shuf[0].index !== 4 && C(shuf).length === 0 && S.reportLines(rev, S.ARMS[n]).filter((l) => /^      k \d+:/.test(l)).map((l) => Number(/^      k (\d+):/.exec(l)[1])).join() === Array.from({ length: 16 }, (_, i) => 4 + i).join());
        const miss = F().filter((r) => r.index !== 9), dup = [...F(), rec(n, 5)];
        ok(`!! ${n}: a missing search is named (4 to 8 and 10 to 19), a search twice is named, an empty ledger reads 'none'`, C(miss).some((x) => /^plain has the searches 4,5,6,7,8,10,11,12,13,14,15,16,17,18,19 \(it needs 4 to 19, once each\)$/.test(x)) && C(dup).some((x) => /plain has the searches 4,5,5,6/.test(x)) && C([]).some((x) => /plain has the searches none/.test(x)));
        ok(`!! ${n}: a record of another family is counted and named`, C([...F(), { ...rec(n, 3), family: "cx", spec: "cx:3" }]).some((x) => /^1 record\(s\) of a family other than plain$/.test(x)));
        ok(`!! ${n}: a seed that is not 96520 + the index is named`, C(F().map((r) => (r.index === 6 ? { ...r, seed: 96527 } : r))).some((x) => /a search whose seed is not 96520 \+ its index/.test(x)));
        ok(`!! ${n}: a record of another recipe is named, for the iterations, the runs, the sigma, the weights a child and the prune budget each`, [["iters", 299], ["runs", 4], ["sigma", 0.31], ["maxK", 3], ["pruneBudget", 61]].every(([k, v]) => C(F().map((r) => (r.index === 6 ? { ...r, recipe: { ...r.recipe, [k]: v } } : r))).some((x) => /a record whose recipe is not the registered one/.test(x))));
        ok(`!! ${n}: a ledger whose records disagree about the START is named, for the train score, the held-out score and the pool crushed count each; a record with no start is named too`, ["train", "heldOut", "poolCrashed"].every((k) => C(F().map((r) => (r.index === 8 ? { ...r, start: { ...r.start, [k]: 0.5 } } : r))).some((x) => /records disagree about the START/.test(x))) && C(F().map((r) => (r.index === 8 ? { ...r, start: undefined } : r))).some((x) => /disagree about the START/.test(x)));
        ok(`!! ${n}: a record whose weights do not fit the count (two of three, or not an array) is named`, C(F().map((r) => (r.index === 5 ? { ...r, weights: [1, 2] } : r))).some((x) => /a record whose weights do not fit its count/.test(x)) && C(F().map((r) => (r.index === 5 ? { ...r, weights: null } : r))).some((x) => /a record whose weights do not fit its count/.test(x)));
        const marks = (over) => C(F().map((r) => (r.index === 7 ? { ...r, ...over } : r)));
        ok(`!! ${n}: a record not marked as this arm is named, for each mark alone: the arm, the mix, the kinds (one, or in the wrong order), the seed ranges (the base alone, a shortened new range, the two ranges swapped, a flat pair) and the dive count (16, one less)`, [{ arm: "fb" }, { mix: "deep-plain" }, { trainKinds: ["far"] }, { trainKinds: ["both", "far"] }, { trainSeeds: [[1, 8]] }, { trainSeeds: [[1, 8], [300001, a.newTo - 1]] }, { trainSeeds: [[300001, a.newTo], [1, 8]] }, { trainSeeds: [1, 8] }, { trainDives: 16 }, { trainDives: a.size - 1 }].every((o) => marks(o).some((x) => mk.test(x))));
        const other = NAMES.find((x) => x !== n);
        ok(`!! ${n}: the other arm's records, round 14's B64 records and round 13's FB records read as this arm fail on the marks, and a ledger with a missing mark field is named`, C(full(other)).some((x) => mk.test(x)) && C(F().map((r) => ({ ...r, arm: "b64", trainSeeds: [[1, 8], [300001, 300024]], trainDives: 64 }))).some((x) => mk.test(x)) && C(F().map((r) => ({ ...r, arm: undefined, trainSeeds: [1, 8], trainDives: 16 }))).some((x) => mk.test(x)) && C(F().map((r) => (r.index === 7 ? { ...r, arm: undefined } : r))).some((x) => mk.test(x)));
        ok(`!! ${n}: a smoke record is named`, C(F().map((r) => (r.index === 7 ? { ...r, smoke: true } : r))).some((x) => /plain has a smoke record/.test(x)));
    }
}

sec("7. THE LEDGER");
{
    for (const n of NAMES) {
        const arm = S.ARMS[n], a = AD[n], R = (r) => S.reportLines(r, arm), F = () => full(n);
        const good = R(F());
        ok(`!! ${n}: a good file reads the checks line, then the arm line (weights, the ${a.size}-dive train set and its seeds, start, eligible count, champion) and one line a search with its gain`, good[0] === `checks: sixteen plain searches (plain:4 to plain:19), one recipe, one start, the ${n} arm (${a.size} far-and-both dives)` && good[1] === "  " + n + " ".repeat(11 - n.length) + `3 weights; train set ${a.size} dives of far and both (seeds 1 to 8 and 300001 to ${a.newTo}); start train 0.8700 held-out 0.8840 pool crushed 0; 16 of 16 searches eligible; champion k 4: train 0.9000, held-out 0.8800, pool crushed 0, 2 weights kept of 5 moved` && good.length === 18 && good[2] === "      k 4: train 0.9000 (gain 0.0300), held-out 0.8800, pool crushed 0, moved 5, kept 2" && /k 19: /.test(good[17]));
        const bad = R(F().filter((r) => r.index !== 12));
        ok(`!! ${n}: a failed check is the first line, 'CHECK FAILED -- ...', and the 'checks:' line is absent`, /^CHECK FAILED -- plain has the searches 4,5,6,7,8,9,10,11,13/.test(bad[0]) && !bad.some((l) => /^checks:/.test(l)));
        const none = R(F().map((r) => ({ ...r, poolCrashed: 2 })));
        ok(`!! ${n}: no eligible champion reads 'NO ELIGIBLE CHAMPION: the family IS rule-low06', and every search is tagged NOT ELIGIBLE`, /0 of 16 searches eligible; NO ELIGIBLE CHAMPION: the family IS rule-low06/.test(none[1]) && none.filter((l) => /NOT ELIGIBLE$/.test(l)).length === 16);
        const best = R(F().map((r) => (r.index === 9 ? { ...r, heldOut: 0.95 } : r.index === 11 ? { ...r, heldOut: 0.99, poolCrashed: 1 } : r)));
        ok(`!! ${n}: the champion is the best held-out of the ELIGIBLE (k 9 at 0.95; k 11 at 0.99 crushed a pool dive and is out and tagged)`, /champion k 9: train 0.9000, held-out 0.9500/.test(best[1]) && best.filter((l) => /NOT ELIGIBLE$/.test(l)).length === 1 && /^      k 11: .*NOT ELIGIBLE$/.test(best[9]) && /15 of 16 searches eligible/.test(best[1]));
        ok(`!! ${n}: no records reads 'no records' after the checks`, J(R([]).slice(1)) === J([`  ${n} no records`]) && /^CHECK FAILED/.test(R([])[0]));
    }
}

sec("8. THE COMMAND");
{
    const run = (argv) => { try { return S.parseArgs(argv); } catch (e) { return e.message; } };
    ok("!! the first word must be run or report; options are checked by name and value; --arm is listed first; there is no --mix", /must be run or report/.test(run([])) && /must be run or report/.test(run(["go"])) && /unknown option "--nope" \(known for run: --arm, --specs, --out, --workers, --runs, --iters, --sigma, --maxK, --prune-budget, --one, --smoke, --quiet\)/.test(run(["run", "--nope"])) && /unknown option "--workers" \(known for report: --arm, --in, --allow-smoke\)/.test(run(["report", "--workers", "2"])) && /unknown option "--mix"/.test(run(["run", "--arm", "b32", "--mix", "far-both", "--specs", "all", "--out", "f"])) && /unexpected argument "x"/.test(run(["run", "x"])) && /--specs needs a value/.test(run(["run", "--arm", "b32", "--specs"])) && /--specs needs a value/.test(run(["run", "--arm", "b32", "--specs", "--out", "f"])) && /needs a number/.test(run(["run", "--arm", "b32", "--iters", "many"])));
    ok("!! --arm is required by run and by report, and must name an arm: missing, b64, a wrong case, an empty value all refused by name; both arms are read", /^run needs --arm b32\|b256$/.test(run(["run", "--specs", "all", "--out", "f"])) && /^report needs --arm b32\|b256$/.test(run(["report", "--in", "f"])) && /^--arm must be one of b32 or b256, got "b64"$/.test(run(["run", "--arm", "b64", "--specs", "all", "--out", "f"])) && /got "B32"/.test(run(["report", "--arm", "B32", "--in", "f"])) && /--arm needs a value/.test(run(["run", "--arm"])) && run(["run", "--arm", "b32", "--specs", "all", "--out", "f"]).arm === "b32" && run(["run", "--arm", "b256", "--specs", "all", "--out", "f"]).arm === "b256" && run(["report", "--arm", "b256", "--in", "f"]).arm === "b256" && run(["report", "--arm", "b32", "--in", "f"]).arm === "b32");
    ok("!! run needs --specs (or --one) and --out (not for --one); report needs --in and reads --allow-smoke", /run needs --specs/.test(run(["run", "--arm", "b32", "--out", "f"])) && /run needs --out/.test(run(["run", "--arm", "b32", "--specs", "all"])) && typeof run(["run", "--arm", "b32", "--one", "plain:4"]) === "object" && /report needs --in/.test(run(["report", "--arm", "b32"])) && run(["report", "--arm", "b32", "--in", "f"]).in === "f" && run(["report", "--arm", "b32", "--in", "f", "--allow-smoke"]).allowSmoke === true && run(["report", "--arm", "b32", "--in", "f"]).allowSmoke === false && run(["report", "--arm", "b32", "--in", "f"]).cmd === "report");
    const d = run(["run", "--arm", "b32", "--specs", "all", "--out", "f"]);
    ok("!! the defaults are the registered recipe WITH 20 runs, one worker, not smoke, not quiet, no --one", d.cmd === "run" && d.workers === 1 && d.smoke === false && d.quiet === false && J(d.recipe) === J({ runs: 20, iters: 300, sigma: 0.3, maxK: 4, pruneBudget: 60 }) && d.out === "f" && d.one === null && d.specs === "all");
    const e = run(["run", "--arm", "b256", "--specs", "plain:4", "--out", "f", "--workers", "3", "--runs", "20", "--iters", "5", "--sigma", "0.1", "--maxK", "2", "--prune-budget", "0", "--smoke", "--quiet"]);
    ok("!! every option is read: workers 3, runs 20, iters 5, sigma 0.1, maxK 2, prune budget 0 (zero is allowed), smoke, quiet; --one is a spec and is the specs", e.workers === 3 && e.recipe.runs === 20 && e.recipe.iters === 5 && e.recipe.sigma === 0.1 && e.recipe.maxK === 2 && e.recipe.pruneBudget === 0 && e.smoke === true && e.quiet === true && run(["run", "--arm", "b32", "--one", "plain:6"]).specs === "plain:6" && run(["run", "--arm", "b32", "--one", "plain:6"]).one === "plain:6" && run(["run", "--arm", "b32", "--one", "plain:6"]).out === null);
    const base = ["run", "--arm", "b32", "--specs", "all", "--out", "f"];
    ok("!! the numbers are checked: workers, runs, iters and maxK whole and at least 1; sigma above 0; prune budget a whole number of 0 or more; specs past the recipe refused; --one takes one spec and a plain 4 to 19", /--workers must be a whole number of 1 or more, got 0/.test(run([...base, "--workers", "0"])) && /--runs must be a whole number/.test(run([...base, "--runs", "1.5"])) && /--iters must be a whole number/.test(run([...base, "--iters", "0"])) && /--maxK must be a whole number/.test(run([...base, "--maxK", "0"])) && /--sigma must be above 0, got 0/.test(run([...base, "--sigma", "0"])) && /--prune-budget must be a whole number of 0 or more, got -1/.test(run([...base, "--prune-budget", "-1"])) && /past the recipe/.test(run(["run", "--arm", "b32", "--specs", "plain:19", "--out", "f", "--runs", "19"])) && /--one takes a single spec/.test(run(["run", "--arm", "b32", "--one", "plain:4-5"])) && /outside plain:4 to plain:19/.test(run(["run", "--arm", "b32", "--one", "plain:2"])));

    const mem = (files = {}) => { const fsx = { ...files }, o = { out: [], err: [], ran: [], armsRan: [], spawned: [], files: fsx }; return Object.assign(o, { io: { out: (m) => o.out.push(m), err: (m) => o.err.push(m), readFile: (f) => { if (!(f in fsx)) throw new Error("ENOENT " + f); return fsx[f]; }, appendFile: (f, t) => { fsx[f] = (fsx[f] || "") + t; }, exists: (f) => f in fsx, spawner: async (s) => { o.spawned.push(`${s.family}:${s.index}`); return rec("b32", s.index); }, runner: (s, opts, lg, arm) => { o.ran.push(`${s.family}:${s.index}` + (opts.smoke ? "s" : "")); o.armsRan.push(arm.name); lg("runner log"); return rec(arm.name, s.index, { smoke: !!opts.smoke, recipe: { ...opts.recipe } }); } } }); };
    const lines = (m, f) => (m.files[f] || "").trim().split("\n").filter(Boolean);
    for (const n of NAMES) {
        const other = NAMES.find((x) => x !== n), A = ["--arm", n], a = AD[n];
        const m1 = mem(), code1 = await S.command(["run", ...A, "--specs", "plain:4-6", "--out", "o.jsonl"], m1.io);
        ok(`!! ${n}: \`run\` trains each spec once with the arm's own marks and APPENDS one JSON line a finished search; the ledger is printed at the end (exit 0); with one worker nothing goes to the spawner`, code1 === 0 && J(m1.ran) === J(["plain:4", "plain:5", "plain:6"]) && m1.armsRan.every((x) => x === n) && lines(m1, "o.jsonl").map((l) => JSON.parse(l).spec).join() === "plain:4,plain:5,plain:6" && lines(m1, "o.jsonl").every((l) => JSON.parse(l).arm === n && JSON.parse(l).trainDives === a.size) && m1.out.some((l) => /^CHECK FAILED/.test(l)) && m1.out.some((l) => l === `[trainPlainScale] ${n}: 3 searches, 0 already in o.jsonl, 3 to run; 1 worker(s); recipe 20 x 300`) && m1.out.filter((l) => /^\[trainPlainScale\] plain:\d+ done$/.test(l)).length === 3 && m1.out.includes("runner log") && m1.spawned.length === 0);
        const recs1 = lines(m1, "o.jsonl").map((l) => JSON.parse(l)), want1 = S.reportLines(recs1, S.ARMS[n]);
        ok(`!! ${n}: the ledger printed at the end of \`run\` is this arm's own report of the records just written, whole, and says the three records are too few (not that they are marked as another arm)`, want1.length > 1 && J(m1.out.slice(-want1.length)) === J(want1) && /^CHECK FAILED/.test(want1[0]) && !/not marked as/.test(want1[0]));
        const code2 = await S.command(["run", ...A, "--specs", "plain:4-7", "--out", "o.jsonl"], m1.io);
        ok(`!! ${n}: \`run\` RESUMES: the specs already in the file are not run again (only plain:7 is), and the file grows by that one line`, code2 === 0 && J(m1.ran.slice(3)) === J(["plain:7"]) && lines(m1, "o.jsonl").length === 4 && m1.out.some((l) => /4 searches, 3 already in o\.jsonl, 1 to run/.test(l)));
        const refuse = async (files, argv, re) => { const m = mem(files), c = await S.command(argv, m.io); return c === 1 && m.ran.length === 0 && m.err.some((l) => re.test(l)) && lines(m, "o.jsonl").length === Object.keys(files).length; };
        const runArgs = ["run", ...A, "--specs", "plain:5", "--out", "o.jsonl"];
        ok(`!! ${n}: a file is NOT mixed with a run of another arm, another recipe or smoke records (refused, exit 1, nothing run, nothing appended), each by name; the other arm's ledger, round 14's and round 13's are other arms`, await refuse({ "o.jsonl": J(rec(other, 4)) + "\n" }, runArgs, /1 record\(s\) of another arm, another recipe or a smoke run \(plain:4\).*use another --out/) && await refuse({ "o.jsonl": J(rec(n, 4, { arm: "b64" })) + "\n" }, runArgs, /another arm, another recipe or a smoke run/) && await refuse({ "o.jsonl": J(rec(n, 4, { arm: undefined, trainSeeds: [1, 8], trainDives: 16 })) + "\n" }, runArgs, /another arm, another recipe or a smoke run/) && await refuse({ "o.jsonl": J(rec(n, 4, { smoke: true })) + "\n" }, runArgs, /another arm, another recipe or a smoke run/) && await refuse({ "o.jsonl": J(rec(n, 4)) + "\n" }, [...runArgs, "--smoke"], /another recipe or a smoke run/));
        const diffs = [{ runs: 19 }, { iters: 100 }, { sigma: 0.5 }, { maxK: 3 }, { pruneBudget: 30 }], refused = [];
        for (const df of diffs) refused.push(await refuse({ "o.jsonl": J(rec(n, 4, { recipe: { ...S.RECIPE, runs: 20, ...df } })) + "\n" }, runArgs, /another recipe/));
        ok(`!! ${n}: a file is refused as another recipe for EACH of the five recipe fields alone: the runs (19), the iterations (100), the sigma (0.5), the weights a child (3) and the prune budget (30)`, refused.length === 5 && refused.every(Boolean), J(refused));
        const m4 = mem({ "o.jsonl": "{not json\n" }), code4 = await S.command(runArgs, m4.io);
        ok(`!! ${n}: a results file that is not JSON stops the run with the module's name (exit 1, nothing run)`, code4 === 1 && m4.ran.length === 0 && m4.err.some((l) => /^trainPlainScale: /.test(l)));
        const m5 = mem(), spawned = [], code5 = await S.command(["run", ...A, "--specs", "plain:4-9", "--out", "o.jsonl", "--workers", "3", "--smoke"], { ...m5.io, spawner: async (s) => { spawned.push(S.specName(s)); return rec(n, s.index, { smoke: true, recipe: { ...S.RECIPE, runs: 20 } }); } });
        ok(`!! ${n}: with more than one worker each search goes to the spawner (the injected one) and none to the runner; the lines are appended whole`, code5 === 0 && J(spawned.slice().sort()) === J(["plain:4", "plain:5", "plain:6", "plain:7", "plain:8", "plain:9"]) && m5.ran.length === 0 && lines(m5, "o.jsonl").length === 6);
        const m6 = mem(), code6 = await S.command(["run", ...A, "--specs", "plain:4-6", "--out", "o.jsonl", "--workers", "2"], { ...m6.io, spawner: async (s) => { if (s.index === 5) throw new Error("child died"); return rec(n, s.index); } });
        ok(`!! ${n}: a failed search stops the run with exit 1, says so with the resume hint, and the searches finished before it stay in the file`, code6 === 1 && m6.err.some((l) => /^trainPlainScale: child died \(the records finished so far are in o\.jsonl; run the same command again to resume\)$/.test(l)) && lines(m6, "o.jsonl").length >= 1 && lines(m6, "o.jsonl").length <= 2);
        const m7 = mem(), code7 = await S.command(["run", ...A, "--one", "plain:11", "--quiet"], m7.io);
        ok(`!! ${n}: \`--one\` prints one RESULT line (JSON) with the arm's marks and writes no file; --quiet silences the log`, code7 === 0 && m7.out.length === 1 && m7.out[0].startsWith("RESULT ") && JSON.parse(m7.out[0].slice(7)).spec === "plain:11" && JSON.parse(m7.out[0].slice(7)).arm === n && m7.armsRan.join() === n && Object.keys(m7.files).length === 0 && m7.err.length === 0 && !m7.out.includes("runner log"));
        const m8 = mem({ "l.jsonl": full(n).map((r) => J(r)).join("\n") + "\n" }), code8 = await S.command(["report", ...A, "--in", "l.jsonl"], m8.io);
        ok(`!! ${n}: \`report\` prints the ledger of the file as this arm (exit 0) and runs nothing`, code8 === 0 && m8.ran.length === 0 && /^checks: sixteen plain searches/.test(m8.out[0]) && m8.out.length === 18);
        const mo = mem({ "l.jsonl": full(n).map((r) => J(r)).join("\n") + "\n" }); await S.command(["report", "--arm", other, "--in", "l.jsonl"], mo.io);
        ok(`!! ${n}: the same file read as the other arm reports CHECK FAILED on the marks`, new RegExp(`^CHECK FAILED -- plain has a record not marked as the ${other} arm`).test(mo.out[0]));
    }
    const rep = async (files, argv) => { const m = mem(files), c = await S.command(argv, m.io); return { c, m }; };
    const r1 = await rep({}, ["report", "--arm", "b32", "--in", "l.jsonl"]), r2 = await rep({ "l.jsonl": "" }, ["report", "--arm", "b32", "--in", "l.jsonl"]), r3 = await rep({ "l.jsonl": J(rec("b32", 4, { smoke: true })) + "\n" }, ["report", "--arm", "b32", "--in", "l.jsonl"]), r4 = await rep({ "l.jsonl": J(rec("b32", 4, { smoke: true })) + "\n" }, ["report", "--arm", "b32", "--in", "l.jsonl", "--allow-smoke"]);
    ok("!! `report` refuses a missing file and an empty one (exit 1), refuses smoke records unless --allow-smoke, and a bad argument is exit 2 with the module's name", r1.c === 1 && /^trainPlainScale: ENOENT l\.jsonl$/.test(r1.m.err[0]) && r2.c === 1 && /has no records/.test(r2.m.err[0]) && r3.c === 1 && /holds smoke records.*--allow-smoke/.test(r3.m.err[0]) && r4.c === 0 && /smoke record/.test(r4.m.out.join("|")) && (await rep({}, ["go"])).c === 2 && /^trainPlainScale: the first word must be run or report/.test((await rep({}, ["go"])).m.err[0]) && (await rep({}, ["run", "--specs", "all", "--out", "f"])).c === 2 && /^trainPlainScale: run needs --arm b32\|b256$/.test((await rep({}, ["run", "--specs", "all", "--out", "f"])).m.err[0]));
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pscale-"));
    try {
        const f = path.join(tmp, "led.jsonl"); fs.writeFileSync(f, full("b256").map((r) => J(r)).join("\n") + "\n");
        const lg = []; const c9 = await S.command(["report", "--arm", "b256", "--in", f], { out: (m) => lg.push(m) });
        ok("!! the default file handling reads a real file by its path (and the defaults for output go to the console, here replaced)", c9 === 0 && /^checks: sixteen plain searches .*the b256 arm/.test(lg[0]) && lg.length === 18);
        for (const n of NAMES) {
            const child = spawnSync(process.execPath, [path.join(HERE, "trainPlainScaleCmd.mjs"), "run", "--arm", n, "--one", "plain:4", "--smoke", "--iters", "1", "--prune-budget", "1", "--quiet"], { cwd: ENG, encoding: "utf8", timeout: 120000 });
            const line = (child.stdout || "").split("\n").find((l) => l.startsWith("RESULT ")), got = line ? JSON.parse(line.slice(7)) : null;
            ok(`!! ${n}: the command line as a child process: \`run --one\` trains one smoke search and prints its RESULT with the arm marks (exit 0)`, child.status === 0 && got && got.spec === "plain:4" && got.arm === n && got.smoke === true && got.trainDives === AD[n].size / 8 && J(got.trainSeeds) === J([[1, 8], [300001, AD[n].newTo]]) && got.weights.length === 2443, `status ${child.status}; ${String(child.stderr).slice(0, 120)}`);
            const rc = await S.runChild({ family: "plain", index: 4 }, { arm: n, smoke: true, recipe: { runs: 20, iters: 1, sigma: 0.3, maxK: 4, pruneBudget: 1 } });
            ok(`!! ${n}: runChild runs the command with --arm and --one and returns the record (the same spec, seed and arm)`, rc.spec === "plain:4" && rc.seed === 96524 && rc.arm === n && rc.smoke === true && rc.trainDives === AD[n].size / 8 && J(rc.recipe) === J({ runs: 20, iters: 1, sigma: 0.3, maxK: 4, pruneBudget: 1 }));
        }
        ok("!! a bad word exits 2 with the message on stderr, and a missing --arm exits 2", spawnSync(process.execPath, [path.join(HERE, "trainPlainScaleCmd.mjs"), "fly"], { cwd: ENG, encoding: "utf8" }).status === 2 && spawnSync(process.execPath, [path.join(HERE, "trainPlainScaleCmd.mjs"), "run", "--one", "plain:4"], { cwd: ENG, encoding: "utf8" }).status === 2);
        const noRes = path.join(tmp, "nores.mjs"), badRes = path.join(tmp, "badres.mjs"); fs.writeFileSync(noRes, "console.log('nothing');\n"); fs.writeFileSync(badRes, "console.log('RESULT {nope');\n");
        const echo = path.join(tmp, "echo.mjs"); fs.writeFileSync(echo, "console.log('RESULT ' + JSON.stringify({ argv: process.argv.slice(2) }));\n");
        const eo1 = await S.runChild({ family: "plain", index: 4 }, { arm: "b256", smoke: true, recipe: { runs: 20, iters: 300, sigma: 0.3, maxK: 4, pruneBudget: 60 } }, echo), eo2 = await S.runChild({ family: "plain", index: 19 }, { arm: "b32", smoke: false, recipe: { runs: 20, iters: 300, sigma: 0.3, maxK: 4, pruneBudget: 60 } }, echo);
        ok("!! runChild's arguments, exactly and in order: run --arm <arm> --one <spec> --runs --iters --sigma --maxK --prune-budget, then --quiet (the child's stderr is the parent's, so a child that is not quiet spills every worker's progress into the terminal) and --smoke only for a smoke run", J(eo1.argv) === J(["run", "--arm", "b256", "--one", "plain:4", "--runs", "20", "--iters", "300", "--sigma", "0.3", "--maxK", "4", "--prune-budget", "60", "--quiet", "--smoke"]) && J(eo2.argv) === J(["run", "--arm", "b32", "--one", "plain:19", "--runs", "20", "--iters", "300", "--sigma", "0.3", "--maxK", "4", "--prune-budget", "60", "--quiet"]), J(eo1.argv));
        const o3 = { arm: "b32", smoke: false, recipe: { runs: 20, iters: 1, sigma: 0.3, maxK: 4, pruneBudget: 1 } };
        const rej = async (script, re) => { try { await S.runChild({ family: "plain", index: 4 }, o3, script); return false; } catch (err) { return re.test(err.message); } };
        ok("!! runChild refuses a child that ends with no RESULT line and one whose RESULT is not JSON, each by name", await rej(noRes, /^child for plain:4 ended with 0 and no RESULT$/) && await rej(badRes, /^child for plain:4 printed a RESULT that is not JSON/));
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
    ok("!! importing the command runs nothing and sets no exit code", (() => { const s = spawnSync(process.execPath, ["--input-type=module", "-e", `const X = await import(${J("file://" + path.join(HERE, "trainPlainScale.mjs"))}); console.log(typeof X.command, process.exitCode === undefined)`], { cwd: ENG, encoding: "utf8" }); return s.status === 0 && s.stdout.trim() === "function true"; })());
}

console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
finished = true;
process.exit(fails ? 1 : 0);
