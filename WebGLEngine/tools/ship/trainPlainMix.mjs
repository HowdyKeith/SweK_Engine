// WebGLEngine/tools/ship/trainPlainMix.mjs -- UNNUMBERED (the version is chosen at ship time) (the command line is tools/ship/trainPlainMixCmd.mjs; the registration is brain/PLAIN_MIX_WIP.md, written and committed BEFORE this file; the gate is tools/ship/trainPlainMix-selfcheck.mjs)
//
// THE TRAINING OF ROUND 13: sixteen plain-net searches on a TRAINING MIX, nothing else changed. A search is trainDecisionCircuit.mjs's `runSearch` (the sparse (1+1)-ES of rung 4a, 300 children, sigma 0.3, 1 to 4 weights a child, a prune toward the start with a budget of 60 evaluations; the untrained plain net IS `rule-low06`), the search seeds are the old plain family's (96520 + k for k = 4 to 19), the held-out (seeds 11 to 20 of four kinds) and the pool (seeds 21 to 32 of four kinds) are the old sets, the noisy gauge is the old gauge; THE TRAINING SET (the fitness) is the one thing that differs:
//   far-both    seeds 1 to 8 of far and of both, 16 dives            (ledger brain/plainMixFarBoth.jsonl)
//   deep-plain  seeds 1 to 8 of deep and of plain, 16 dives          (ledger brain/plainMixDeepPlain.jsonl)
// The old training set was seeds 1 to 4 of all four kinds, also 16 dives. ONE JOB IS ONE SEARCH; the record is runSearch's (spec, family "plain", index, seed, recipe, weights rounded to six decimals, the start's numbers, train and held-out scores, the pool crushed count) plus `mix`, `trainKinds`, `trainSeeds` and `trainDives`, so the flights of takeRankingValidityCmd.mjs read it as a plain-family ledger. Resumable; any number of worker processes.
// THE AUDIT IS NOT READ HERE. Pure apart from the files it reads and the processes it starts. No clock, no Math.random.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import * as T from "../../brain/needsTask.mjs";
import * as D from "./trainDecisionCircuit.mjs";
import { RECIPE, setsOf } from "./trainNeedsCircuit.mjs";
import { readRecords } from "./trainSubCircuits.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const FAMILY = "plain", RUNS = 20, FIRST = 4, LAST = 19, TRAIN_SEEDS = Object.freeze({ from: 1, to: 8 });
export const MIXES = Object.freeze({
    "far-both": Object.freeze({ name: "far-both", kinds: Object.freeze(["far", "both"]), out: "brain/plainMixFarBoth.jsonl" }),
    "deep-plain": Object.freeze({ name: "deep-plain", kinds: Object.freeze(["plain", "deep"]), out: "brain/plainMixDeepPlain.jsonl" }),
});
export { RECIPE };
export const specName = (s) => `${s.family}:${s.index}`;
const mixOf = (name) => { if (!Object.prototype.hasOwnProperty.call(MIXES, name)) throw new Error(`trainPlainMix: unknown mix ${JSON.stringify(name)} (known: ${Object.keys(MIXES).join(", ")})`); return MIXES[name]; };

/** The training set of a mix: seeds 1 to 8 of each of its kinds, the kinds in the survey task's order (plain, deep, far, both). */
export function trainSetOf(name) {
    const m = mixOf(name);
    return Object.freeze(T.KINDS.filter((k) => m.kinds.includes(k)).flatMap((k) => Array.from({ length: TRAIN_SEEDS.to - TRAIN_SEEDS.from + 1 }, (_, i) => T.scenario(TRAIN_SEEDS.from + i, k))));
}
/** The sets of a search of this mix: the old sets (setsOf) with the train set replaced; `smoke` shrinks every one to every eighth dive, as setsOf does. */
export function setsOfMix(name, { smoke = false } = {}) {
    const base = setsOf({ smoke }), tr = trainSetOf(name);
    return { ...base, train: smoke ? tr.filter((_, i) => i % 8 === 0) : tr };
}

/** Specs: "all" (plain:4 to plain:19), or a comma list of `plain:K` and `plain:K-L`, K and L from 4 to 19 (0 to 3 are the old searches' seeds and are not retrained here). */
export function parseSpecs(text, runs = RUNS) {
    const t = String(text).trim();
    if (t === "all") return Array.from({ length: LAST - FIRST + 1 }, (_, i) => ({ family: FAMILY, index: FIRST + i }));
    const specs = D.parseSpecs(t, runs);
    for (const s of specs) {
        if (s.family !== FAMILY) throw new Error(`trainPlainMix.parseSpecs: ${specName(s)} is not a plain search (this round trains plain:${FIRST} to plain:${LAST} only)`);
        if (s.index < FIRST || s.index > LAST) throw new Error(`trainPlainMix.parseSpecs: ${specName(s)} is outside plain:${FIRST} to plain:${LAST} (0 to 3 are the old family's seeds)`);
    }
    return specs;
}

/** One search of one mix, graded: runSearch's record on the mix's train set, marked with the mix. `opts`: recipe, smoke, search (a seam for the gate: defaults to runSearch), plus runSearch's own (policy, gauge). */
export function runMixSearch(spec, name, opts = {}, log = () => {}) {
    const m = mixOf(name), { search = D.runSearch, ...rest } = opts, sets = rest.sets || setsOfMix(name, { smoke: !!rest.smoke });
    const rec = search(spec, { ...rest, smoke: !!rest.smoke, sets }, log);
    return { ...rec, mix: m.name, trainKinds: [...m.kinds], trainSeeds: [TRAIN_SEEDS.from, TRAIN_SEEDS.to], trainDives: sets.train.length };
}

/** The checks of one arm's ledger: the failures, by name. plain:4 to plain:19 once each with the old seeds, one recipe (the registered one with runs 20), one start, weights that fit, every record marked with this mix. */
export function checksOf(records, name) {
    const m = mixOf(name), f = [], rs = records.filter((r) => r.family === FAMILY).sort((a, b) => a.index - b.index), idx = rs.map((r) => r.index);
    if (records.length !== rs.length) f.push(`${records.length - rs.length} record(s) of a family other than ${FAMILY}`);
    if (idx.join() !== Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i).join()) f.push(`${FAMILY} has the searches ${idx.join(",") || "none"} (it needs ${FIRST} to ${LAST}, once each)`);
    if (rs.some((r) => r.seed !== 96520 + r.index)) f.push(`${FAMILY} has a search whose seed is not 96520 + its index`);
    if (rs.some((r) => JSON.stringify(r.recipe) !== JSON.stringify({ ...RECIPE, runs: RUNS }))) f.push(`${FAMILY} has a record whose recipe is not the registered one (${JSON.stringify({ ...RECIPE, runs: RUNS })})`);
    if (rs.some((r) => !r.start || r.start.train !== rs[0].start.train || r.start.heldOut !== rs[0].start.heldOut || r.start.poolCrashed !== rs[0].start.poolCrashed)) f.push(`${FAMILY}'s records disagree about the START (the untrained pilot is one pilot)`);
    if (rs.some((r) => !Array.isArray(r.weights) || r.weights.length !== r.weightCount)) f.push(`${FAMILY} has a record whose weights do not fit its count`);
    if (rs.some((r) => r.mix !== m.name || JSON.stringify(r.trainKinds) !== JSON.stringify(m.kinds) || JSON.stringify(r.trainSeeds) !== JSON.stringify([TRAIN_SEEDS.from, TRAIN_SEEDS.to]) || r.trainDives !== 16)) f.push(`${FAMILY} has a record not marked as the ${m.name} mix (kinds ${m.kinds.join(" and ")}, seeds ${TRAIN_SEEDS.from} to ${TRAIN_SEEDS.to}, 16 dives)`);
    if (rs.some((r) => r.smoke)) f.push(`${FAMILY} has a smoke record`);
    return f;
}
const f4 = (x) => (Number.isFinite(x) ? x.toFixed(4) : String(x));
/** The ledger of one arm: the checks line or CHECK FAILED lines, the start, the eligible count, the champion by the old rule, and one line a search. */
export function reportLines(records, name) {
    const m = mixOf(name), lines = [], fails = checksOf(records, name);
    if (fails.length) for (const x of fails) lines.push(`CHECK FAILED -- ${x}`); else lines.push(`checks: sixteen plain searches (${FAMILY}:${FIRST} to ${FAMILY}:${LAST}), one recipe, one start, the ${m.name} mix`);
    const rs = records.filter((r) => r.family === FAMILY).sort((a, b) => a.index - b.index);
    if (!rs.length) { lines.push(`  ${m.name} no records`); return lines; }
    const c = D.championOf(records, FAMILY), s0 = rs[0].start;
    lines.push(`  ${m.name.padEnd(10)} ${rs[0].weightCount} weights; train set ${m.kinds.join(" and ")}; start train ${f4(s0.train)} held-out ${f4(s0.heldOut)} pool crushed ${s0.poolCrashed}; ${c.eligible} of ${c.searches} searches eligible; ` + (c.none ? "NO ELIGIBLE CHAMPION: the family IS rule-low06" : `champion k ${c.record.index}: train ${f4(c.record.trainScore)}, held-out ${f4(c.record.heldOut)}, pool crushed ${c.record.poolCrashed}, ${c.record.kept} weights kept of ${c.record.moved} moved`));
    for (const r of rs) lines.push(`      k ${r.index}: train ${f4(r.trainScore)} (gain ${f4(r.trainScore - r.start.train)}), held-out ${f4(r.heldOut)}, pool crushed ${r.poolCrashed}, moved ${r.moved}, kept ${r.kept}${r.poolCrashed <= r.start.poolCrashed ? "" : " NOT ELIGIBLE"}`);
    return lines;
}

// ---- the command ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
export function parseArgs(argv) {
    const [cmd, ...rest] = argv;
    if (cmd !== "run" && cmd !== "report") throw new Error(`the first word must be run or report, got ${JSON.stringify(cmd)}`);
    const known = cmd === "run" ? { mix: String, specs: String, out: String, workers: Number, runs: Number, iters: Number, sigma: Number, maxK: Number, "prune-budget": Number, one: String, smoke: Boolean, quiet: Boolean } : { in: String, mix: String, "allow-smoke": Boolean }, given = {};
    for (let i = 0; i < rest.length; i++) {
        const a = rest[i]; if (!a.startsWith("--")) throw new Error(`unexpected argument ${JSON.stringify(a)}`);
        const k = a.slice(2); if (!(k in known)) throw new Error(`unknown option ${JSON.stringify(a)} (known for ${cmd}: ${Object.keys(known).map((n) => "--" + n).join(", ")})`);
        if (known[k] === Boolean) given[k] = true; else { const v = rest[++i]; if (v == null || v.startsWith("--")) throw new Error(`${a} needs a value`); given[k] = known[k] === Number ? Number(v) : v; if (known[k] === Number && !Number.isFinite(given[k])) throw new Error(`${a} needs a number, got ${JSON.stringify(v)}`); }
    }
    if (!given.mix) throw new Error(`${cmd} needs --mix <${Object.keys(MIXES).join(" | ")}>`);
    mixOf(given.mix);
    if (cmd === "report") { if (!given.in) throw new Error("report needs --in <results file>"); return { cmd, mix: given.mix, in: given.in, allowSmoke: !!given["allow-smoke"] }; }
    if (!given.one && !given.specs) throw new Error(`run needs --specs <list> (all, or a list such as plain:4-7)`);
    if (!given.one && !given.out) throw new Error("run needs --out <results file>");
    const o = { cmd, mix: given.mix, specs: given.specs || given.one, one: given.one || null, out: given.out || null, workers: given.workers ?? 1, recipe: { runs: given.runs ?? RUNS, iters: given.iters ?? RECIPE.iters, sigma: given.sigma ?? RECIPE.sigma, maxK: given.maxK ?? RECIPE.maxK, pruneBudget: given["prune-budget"] ?? RECIPE.pruneBudget }, smoke: !!given.smoke, quiet: !!given.quiet };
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
    let o; try { o = parseArgs(argv); } catch (e) { err("trainPlainMix: " + e.message); return 2; }
    if (o.cmd === "report") {
        let records; try { records = readRecords(readFile(o.in)); } catch (e) { err("trainPlainMix: " + e.message); return 1; }
        if (!records.length) { err("trainPlainMix: the results file has no records"); return 1; }
        if (records.some((r) => r.smoke) && !o.allowSmoke) { err("trainPlainMix: the file holds smoke records (a throwaway recipe on a few dives): pass --allow-smoke to read them anyway"); return 1; }
        for (const l of reportLines(records, o.mix)) out(l); return 0;
    }
    const opts = { recipe: o.recipe, smoke: o.smoke }, log = o.quiet ? () => {} : out, runJob = (s, lg) => (io.runner ? io.runner(s, opts, lg, o.mix) : runMixSearch(s, o.mix, opts, lg));
    if (o.one) { const rec = runJob(parseSpecs(o.one, o.recipe.runs)[0], o.quiet ? () => {} : (m) => err(m)); out("RESULT " + JSON.stringify(rec)); return 0; }
    let have = []; if (exists(o.out)) { try { have = readRecords(readFile(o.out)); } catch (e) { err("trainPlainMix: " + e.message); return 1; } }
    const stale = have.filter((r) => !!r.smoke !== o.smoke || !sameRecipe(r, o) || r.mix !== o.mix);
    if (stale.length) { err(`trainPlainMix: ${o.out} holds ${stale.length} record(s) of another mix, another recipe or a smoke run (${stale.map((r) => r.spec).join(", ")}): it is not mixed with this run -- use another --out`); return 1; }
    const specs = parseSpecs(o.specs, o.recipe.runs), done = new Set(have.map((r) => r.spec)), todo = specs.filter((s) => !done.has(specName(s))), records = [...have];
    log(`[trainPlainMix] ${o.mix}: ${specs.length} searches, ${specs.length - todo.length} already in ${o.out}, ${todo.length} to run; ${o.workers} worker(s); recipe ${o.recipe.runs} x ${o.recipe.iters}${o.smoke ? " (SMOKE)" : ""}`);
    const spawner = io.spawner || ((spec) => runChild(spec, o)), queue = [...todo];
    const worker = async () => { while (queue.length) { const s = queue.shift(), rec = o.workers > 1 ? await spawner(s) : runJob(s, o.quiet ? () => {} : (m) => log(m)); appendFile(o.out, JSON.stringify(rec) + "\n"); records.push(rec); log(`[trainPlainMix] ${specName(s)} done`); } };
    try { await Promise.all(Array.from({ length: Math.min(o.workers, queue.length) }, worker)); } catch (e) { err("trainPlainMix: " + e.message + " (the records finished so far are in " + o.out + "; run the same command again to resume)"); return 1; }
    for (const l of reportLines(records, o.mix)) out(l);
    return 0;
}
/** One search in a child process (this command with --one; `script` is for the gate): resolves the record. */
export function runChild(spec, o, script = path.join(HERE, "trainPlainMixCmd.mjs")) {
    return new Promise((resolve, reject) => {
        const args = [script, "run", "--mix", o.mix, "--one", specName(spec), "--runs", String(o.recipe.runs), "--iters", String(o.recipe.iters), "--sigma", String(o.recipe.sigma), "--maxK", String(o.recipe.maxK), "--prune-budget", String(o.recipe.pruneBudget), "--quiet", ...(o.smoke ? ["--smoke"] : [])];
        const p = spawn(process.execPath, args, { stdio: ["ignore", "pipe", "inherit"] }); let buf = "";
        p.stdout.on("data", (d) => { buf += d; }); p.on("error", reject);
        p.on("close", (code) => {
            const line = buf.split("\n").find((l) => l.startsWith("RESULT "));
            if (!line) return reject(new Error(`child for ${specName(spec)} ended with ${code} and no RESULT`));
            try { resolve(JSON.parse(line.slice(7))); } catch (e) { reject(new Error(`child for ${specName(spec)} printed a RESULT that is not JSON: ${e.message}`)); }
        });
    });
}
