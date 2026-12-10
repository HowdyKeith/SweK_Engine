// WebGLEngine/tools/ship/trainPlainSize.mjs -- UNNUMBERED (the version is chosen at ship time) (the command line is tools/ship/trainPlainSizeCmd.mjs; the registration is brain/PLAIN_SIZE_WIP.md, written and committed BEFORE this file; the gate is tools/ship/trainPlainSize-selfcheck.mjs)
//
// THE TRAINING OF ROUND 14: sixteen plain-net searches on a far-and-both training set of 64 dives, nothing else changed from round 13's FB arm (tools/ship/trainPlainMix.mjs, brain/plainMixFarBoth.jsonl). A search is trainDecisionCircuit.mjs's `runSearch` (the sparse (1+1)-ES of rung 4a, 300 children, sigma 0.3, 1 to 4 weights a child, a prune toward the start with a budget of 60 evaluations; the untrained plain net IS `rule-low06`), run 20 times, on the four-kind held-out (seeds 11 to 20) and pool (seeds 21 to 32), the noisy gauge, the first-order orientation step. The ONE thing that differs from FB is the training set:
//   b64   the 16 dives of FB (seeds 1 to 8 of far and of both) plus 48 new ones (seeds 300001 to 300024 of far and of both): 64 dives, 32 of far then 32 of both, the seeds ascending inside a kind     (ledger brain/plainSize64.jsonl)
// The 64 CONTAIN the 16, and they are built FROM round 13's `trainSetOf("far-both")`, not re-typed. ONE JOB IS ONE SEARCH; the record is runSearch's (spec, family "plain", index, seed, recipe, weights rounded to six decimals, the start's numbers, train and held-out scores, the pool crushed count) plus `arm`, `mix`, `trainKinds`, `trainSeeds` (the two ranges) and `trainDives`, and with --workers above 1 each search is its own process. The ledger is resumable (a spec already in the file is not run again) and a file is never mixed with another arm, another recipe or smoke records.
// THE AUDIT IS NOT READ HERE. Pure apart from the files it reads and the processes it starts. No clock, no Math.random.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import * as T from "../../brain/needsTask.mjs";
import * as D from "./trainDecisionCircuit.mjs";
import * as X from "./trainPlainMix.mjs";
import { setsOf } from "./trainNeedsCircuit.mjs";
import { readRecords } from "./trainSubCircuits.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const FAMILY = X.FAMILY, RUNS = X.RUNS, FIRST = X.FIRST, LAST = X.LAST, RECIPE = X.RECIPE, SIZE = 64;
export const BASE_SEEDS = X.TRAIN_SEEDS, NEW_SEEDS = Object.freeze({ from: 300001, to: 300024 });
export const SEED_RANGES = Object.freeze([Object.freeze([BASE_SEEDS.from, BASE_SEEDS.to]), Object.freeze([NEW_SEEDS.from, NEW_SEEDS.to])]);
export const ARM = Object.freeze({ name: "b64", mix: "far-both", kinds: X.MIXES["far-both"].kinds, out: "brain/plainSize64.jsonl" });
export const specName = X.specName, parseSpecs = X.parseSpecs;
const J = JSON.stringify;

/** The training set of the arm: for each of far and both (the survey task's order), the 8 dives of round 13's FB set and then the 24 new seeds ascending: 64 dives, frozen. */
export function trainSetOf() {
    const base = X.trainSetOf(ARM.mix);
    return Object.freeze(T.KINDS.filter((k) => ARM.kinds.includes(k)).flatMap((k) => [...base.filter((s) => s.kind === k), ...Array.from({ length: NEW_SEEDS.to - NEW_SEEDS.from + 1 }, (_, i) => T.scenario(NEW_SEEDS.from + i, k))]));
}
/** The sets of a search of this arm: the old sets (setsOf) with the train set replaced; `smoke` shrinks every one to every eighth dive, as setsOf does. */
export function setsOfArm({ smoke = false } = {}) {
    const base = setsOf({ smoke }), tr = trainSetOf();
    return { ...base, train: smoke ? tr.filter((_, i) => i % 8 === 0) : tr };
}

/** One search of the arm, graded: runSearch's record on the 64-dive train set, marked with the arm. `opts`: recipe, smoke, search (a seam for the gate: defaults to runSearch), sets, plus runSearch's own (policy, gauge). */
export function runSizeSearch(spec, opts = {}, log = () => {}) {
    const { search = D.runSearch, ...rest } = opts, sets = rest.sets || setsOfArm({ smoke: !!rest.smoke });
    const rec = search(spec, { ...rest, smoke: !!rest.smoke, sets }, log);
    return { ...rec, arm: ARM.name, mix: ARM.mix, trainKinds: [...ARM.kinds], trainSeeds: SEED_RANGES.map((r) => [...r]), trainDives: sets.train.length };
}

/** The checks of the ledger: the failures, by name. plain:4 to plain:19 once each with the old seeds, one recipe (the registered one with runs 20), one start, weights that fit, every record marked as this arm with its two seed ranges and 64 dives. */
export function checksOf(records) {
    const f = [], rs = records.filter((r) => r.family === FAMILY).sort((a, b) => a.index - b.index), idx = rs.map((r) => r.index), want = { ...RECIPE, runs: RUNS };
    if (records.length !== rs.length) f.push(`${records.length - rs.length} record(s) of a family other than ${FAMILY}`);
    if (idx.join() !== Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i).join()) f.push(`${FAMILY} has the searches ${idx.join(",") || "none"} (it needs ${FIRST} to ${LAST}, once each)`);
    if (rs.some((r) => r.seed !== 96520 + r.index)) f.push(`${FAMILY} has a search whose seed is not 96520 + its index`);
    if (rs.some((r) => J(r.recipe) !== J(want))) f.push(`${FAMILY} has a record whose recipe is not the registered one (${J(want)})`);
    if (rs.some((r) => !r.start || r.start.train !== rs[0].start.train || r.start.heldOut !== rs[0].start.heldOut || r.start.poolCrashed !== rs[0].start.poolCrashed)) f.push(`${FAMILY}'s records disagree about the START (the untrained pilot is one pilot)`);
    if (rs.some((r) => !Array.isArray(r.weights) || r.weights.length !== r.weightCount)) f.push(`${FAMILY} has a record whose weights do not fit its count`);
    if (rs.some((r) => r.arm !== ARM.name || r.mix !== ARM.mix || J(r.trainKinds) !== J(ARM.kinds) || J(r.trainSeeds) !== J(SEED_RANGES) || r.trainDives !== SIZE)) f.push(`${FAMILY} has a record not marked as the ${ARM.name} arm (the ${ARM.mix} mix, seeds ${BASE_SEEDS.from} to ${BASE_SEEDS.to} and ${NEW_SEEDS.from} to ${NEW_SEEDS.to}, ${SIZE} dives)`);
    if (rs.some((r) => r.smoke)) f.push(`${FAMILY} has a smoke record`);
    return f;
}
const f4 = (x) => (Number.isFinite(x) ? x.toFixed(4) : String(x));
/** The ledger: the checks line or CHECK FAILED lines, the start, the eligible count, the champion by the old rule, and one line a search. */
export function reportLines(records) {
    const lines = [], fails = checksOf(records);
    if (fails.length) for (const x of fails) lines.push(`CHECK FAILED -- ${x}`); else lines.push(`checks: sixteen plain searches (${FAMILY}:${FIRST} to ${FAMILY}:${LAST}), one recipe, one start, the ${ARM.name} arm (${SIZE} far-and-both dives)`);
    const rs = records.filter((r) => r.family === FAMILY).sort((a, b) => a.index - b.index);
    if (!rs.length) { lines.push(`  ${ARM.name} no records`); return lines; }
    const c = D.championOf(records, FAMILY), s0 = rs[0].start;
    lines.push(`  ${ARM.name.padEnd(10)} ${rs[0].weightCount} weights; train set ${SIZE} dives of ${ARM.kinds.join(" and ")} (seeds ${BASE_SEEDS.from} to ${BASE_SEEDS.to} and ${NEW_SEEDS.from} to ${NEW_SEEDS.to}); start train ${f4(s0.train)} held-out ${f4(s0.heldOut)} pool crushed ${s0.poolCrashed}; ${c.eligible} of ${c.searches} searches eligible; ` + (c.none ? "NO ELIGIBLE CHAMPION: the family IS rule-low06" : `champion k ${c.record.index}: train ${f4(c.record.trainScore)}, held-out ${f4(c.record.heldOut)}, pool crushed ${c.record.poolCrashed}, ${c.record.kept} weights kept of ${c.record.moved} moved`));
    for (const r of rs) lines.push(`      k ${r.index}: train ${f4(r.trainScore)} (gain ${f4(r.trainScore - r.start.train)}), held-out ${f4(r.heldOut)}, pool crushed ${r.poolCrashed}, moved ${r.moved}, kept ${r.kept}${r.poolCrashed <= r.start.poolCrashed ? "" : " NOT ELIGIBLE"}`);
    return lines;
}

// ---- the command ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
export function parseArgs(argv) {
    const [cmd, ...rest] = argv;
    if (cmd !== "run" && cmd !== "report") throw new Error(`the first word must be run or report, got ${J(cmd)}`);
    const known = cmd === "run" ? { specs: String, out: String, workers: Number, runs: Number, iters: Number, sigma: Number, maxK: Number, "prune-budget": Number, one: String, smoke: Boolean, quiet: Boolean } : { in: String, "allow-smoke": Boolean }, given = {};
    for (let i = 0; i < rest.length; i++) {
        const a = rest[i]; if (!a.startsWith("--")) throw new Error(`unexpected argument ${J(a)}`);
        const k = a.slice(2); if (!(k in known)) throw new Error(`unknown option ${J(a)} (known for ${cmd}: ${Object.keys(known).map((n) => "--" + n).join(", ")})`);
        if (known[k] === Boolean) given[k] = true; else { const v = rest[++i]; if (v == null || v.startsWith("--")) throw new Error(`${a} needs a value`); given[k] = known[k] === Number ? Number(v) : v; if (known[k] === Number && !Number.isFinite(given[k])) throw new Error(`${a} needs a number, got ${J(v)}`); }
    }
    if (cmd === "report") { if (!given.in) throw new Error("report needs --in <results file>"); return { cmd, in: given.in, allowSmoke: !!given["allow-smoke"] }; }
    if (!given.one && !given.specs) throw new Error(`run needs --specs <list> (all, or a list such as plain:4-7)`);
    if (!given.one && !given.out) throw new Error("run needs --out <results file>");
    const o = { cmd, specs: given.specs || given.one, one: given.one || null, out: given.out || null, workers: given.workers ?? 1, recipe: { runs: given.runs ?? RUNS, iters: given.iters ?? RECIPE.iters, sigma: given.sigma ?? RECIPE.sigma, maxK: given.maxK ?? RECIPE.maxK, pruneBudget: given["prune-budget"] ?? RECIPE.pruneBudget }, smoke: !!given.smoke, quiet: !!given.quiet };
    for (const [k, v] of [["workers", o.workers], ["runs", o.recipe.runs], ["iters", o.recipe.iters], ["maxK", o.recipe.maxK]]) if (!(Number.isInteger(v) && v >= 1)) throw new Error(`--${k} must be a whole number of 1 or more, got ${v}`);
    if (!(o.recipe.sigma > 0)) throw new Error(`--sigma must be above 0, got ${o.recipe.sigma}`);
    if (!(Number.isInteger(o.recipe.pruneBudget) && o.recipe.pruneBudget >= 0)) throw new Error(`--prune-budget must be a whole number of 0 or more, got ${o.recipe.pruneBudget}`);
    parseSpecs(o.specs, o.recipe.runs); if (o.one && parseSpecs(o.one, o.recipe.runs).length !== 1) throw new Error("--one takes a single spec");
    return o;
}
const sameRecipe = (rec, o) => ["runs", "iters", "sigma", "maxK", "pruneBudget"].every((k) => rec.recipe[k] === o.recipe[k]);
/** THE COMMAND as a function: `run` trains the searches not yet in --out (each in its own process when --workers is above 1), appending one line each, and prints the ledger; `report` prints it. Returns 0, 1 (a refusal while running) or 2 (a bad argument). `io`: { out, err, readFile, appendFile, exists, runner, spawner }. */
export async function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), readFile = io.readFile || ((f) => fs.readFileSync(path.resolve(ENG, f), "utf8")), appendFile = io.appendFile || ((f, t) => fs.appendFileSync(path.resolve(ENG, f), t)), exists = io.exists || ((f) => fs.existsSync(path.resolve(ENG, f)));
    let o; try { o = parseArgs(argv); } catch (e) { err("trainPlainSize: " + e.message); return 2; }
    if (o.cmd === "report") {
        let records; try { records = readRecords(readFile(o.in)); } catch (e) { err("trainPlainSize: " + e.message); return 1; }
        if (!records.length) { err("trainPlainSize: the results file has no records"); return 1; }
        if (records.some((r) => r.smoke) && !o.allowSmoke) { err("trainPlainSize: the file holds smoke records (a throwaway recipe on a few dives): pass --allow-smoke to read them anyway"); return 1; }
        for (const l of reportLines(records)) out(l); return 0;
    }
    const opts = { recipe: o.recipe, smoke: o.smoke }, log = o.quiet ? () => {} : out, runJob = (s, lg) => (io.runner ? io.runner(s, opts, lg) : runSizeSearch(s, opts, lg));
    if (o.one) { const rec = runJob(parseSpecs(o.one, o.recipe.runs)[0], o.quiet ? () => {} : (m) => err(m)); out("RESULT " + J(rec)); return 0; }
    let have = []; if (exists(o.out)) { try { have = readRecords(readFile(o.out)); } catch (e) { err("trainPlainSize: " + e.message); return 1; } }
    const stale = have.filter((r) => !!r.smoke !== o.smoke || !sameRecipe(r, o) || r.arm !== ARM.name);
    if (stale.length) { err(`trainPlainSize: ${o.out} holds ${stale.length} record(s) of another arm, another recipe or a smoke run (${stale.map((r) => r.spec).join(", ")}): it is not mixed with this run -- use another --out`); return 1; }
    const specs = parseSpecs(o.specs, o.recipe.runs), done = new Set(have.map((r) => r.spec)), todo = specs.filter((s) => !done.has(specName(s))), records = [...have];
    log(`[trainPlainSize] ${ARM.name}: ${specs.length} searches, ${specs.length - todo.length} already in ${o.out}, ${todo.length} to run; ${o.workers} worker(s); recipe ${o.recipe.runs} x ${o.recipe.iters}${o.smoke ? " (SMOKE)" : ""}`);
    const spawner = io.spawner || ((spec) => runChild(spec, o)), queue = [...todo];
    const worker = async () => { while (queue.length) { const s = queue.shift(), rec = o.workers > 1 ? await spawner(s) : runJob(s, o.quiet ? () => {} : (m) => log(m)); appendFile(o.out, J(rec) + "\n"); records.push(rec); log(`[trainPlainSize] ${specName(s)} done`); } };
    try { await Promise.all(Array.from({ length: Math.min(o.workers, queue.length) }, worker)); } catch (e) { err("trainPlainSize: " + e.message + " (the records finished so far are in " + o.out + "; run the same command again to resume)"); return 1; }
    for (const l of reportLines(records)) out(l);
    return 0;
}
/** One search in a child process (this command with --one; `script` is for the gate): resolves the record. */
export function runChild(spec, o, script = path.join(HERE, "trainPlainSizeCmd.mjs")) {
    return new Promise((resolve, reject) => {
        const args = [script, "run", "--one", specName(spec), "--runs", String(o.recipe.runs), "--iters", String(o.recipe.iters), "--sigma", String(o.recipe.sigma), "--maxK", String(o.recipe.maxK), "--prune-budget", String(o.recipe.pruneBudget), "--quiet", ...(o.smoke ? ["--smoke"] : [])];
        const p = spawn(process.execPath, args, { stdio: ["ignore", "pipe", "inherit"] }); let buf = "";
        p.stdout.on("data", (d) => { buf += d; }); p.on("error", reject);
        p.on("close", (code) => {
            const line = buf.split("\n").find((l) => l.startsWith("RESULT "));
            if (!line) return reject(new Error(`child for ${specName(spec)} ended with ${code} and no RESULT`));
            try { resolve(JSON.parse(line.slice(7))); } catch (e) { reject(new Error(`child for ${specName(spec)} printed a RESULT that is not JSON: ${e.message}`)); }
        });
    });
}
