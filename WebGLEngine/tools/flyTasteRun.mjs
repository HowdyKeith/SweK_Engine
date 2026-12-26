#!/usr/bin/env node
// WebGLEngine/tools/flyTasteRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyTaste-selfcheck.mjs (its pure parts, and whole runs of made-up brains).
// Registered first: brain/FLY_DAY_DEMO_WIP.md section 31 (committed at 364441271, before this file existed).
//
//   node tools/flyTasteRun.mjs --registered --graph <his graph, as the fetch left it> --shiu <dir> --her-annotations <file> [--workers 4]
//
// THE RUN OF STAGE 19b (31.2): brain/flyTaste.mjs's 24 arms, 165 trials of Shiu et al.'s model, 115 on the male's wiring and 50 on the female's. One trial is one second from rest on the CPU; the workers share the
// three nets and take the trials one by one. The run file is RAW: for every trial MN9's two counts, all the spikes, and how many cells fired. No rate, no row, no verdict: tools/flyDayStage19bAgg.mjs is the one reader.
// It stops, writing nothing, if there is a run already; if 19a's file, his graph or her files are not the ones the record names; or if 19a did not name the cells or gave no scale (31.2: 19b then waits for an amendment).
// NOTHING IT PRINTS IS A RESULT: it says how many trials are done, how long they took, and where the file is.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as Ear from "../brain/flyEar.mjs";
import * as F from "../brain/flywireData.mjs";
import * as T from "../brain/flyTaste.mjs";
import { fileSha } from "./flyEarFetch.mjs";

const HERE = fileURLToPath(import.meta.url), ENG = path.resolve(path.dirname(HERE), "..");
/** Every module `entries` import, themselves included, by their relative imports: { path (from the engine's root): sha256 }, in path order. (tools/flyDayPlumeRun.modulesOf cannot read the parquet reader's files: they have
 *  no semicolons, so it runs on from an `export function` into a comment that names a file of types which is not there.) */
export function modulesOf(entries, read = (rel) => fs.readFileSync(path.join(ENG, rel))) {
    const seen = new Map(), todo = [...entries];
    while (todo.length) {
        const rel = todo.pop(); if (seen.has(rel)) continue;
        const b = read(rel); seen.set(rel, Ear.sha256(b));
        for (const m of b.toString("utf8").matchAll(/^\s*(?:import|export)\s+(?:[\w$*{}\s,]+?\sfrom\s+)?["'](\.{1,2}\/[^"']+)["']/gm)) todo.push(path.posix.join(path.posix.dirname(rel), m[1]));
    }
    return Object.fromEntries([...seen].sort((a, b) => (a[0] < b[0] ? -1 : 1)));
}
/** What the run hashes: this file and every module it imports, and theirs. */
export const ENTRY = Object.freeze(["tools/flyTasteRun.mjs"]);
const FLAGS = Object.freeze({ "--graph": "graph", "--shiu": "shiu", "--her-annotations": "herAnnotations", "--workers": "workers" });

/** The command's arguments: { graph, shiu, herAnnotations, workers }. There is one run, the registered one, and it takes no choice of arm, seed or scale. */
export function argsOf(argv) {
    const got = {}; let registered = 0;
    for (let i = 0; i < argv.length; i++) {
        if (argv[i] === "--registered") { registered++; continue; }
        const k = FLAGS[argv[i]], v = argv[i + 1];
        if (!k || k in got || !v || v.startsWith("--")) throw new Error(`flyTasteRun: ${argv[i]} is not an argument it takes, or has no value, or is there twice`);
        got[k] = v; i++;
    }
    if (registered !== 1 || !got.graph || !got.shiu || !got.herAnnotations) throw new Error("usage: node tools/flyTasteRun.mjs --registered --graph <file> --shiu <dir> --her-annotations <file> [--workers 4]");
    const workers = Number(got.workers ?? 4);
    if (!Number.isInteger(workers) || workers < 1) throw new Error("flyTasteRun: --workers is a whole number from 1");
    return { ...got, workers };
}
/** The trials, [{ arm, seed }], the dearest arms first so that no worker is left alone with a long one. The order changes no trial: each starts from rest with its own seed. */
export function jobsOf(arms) {
    const dear = (a) => (a.raw ? 4 : a.net === "whole" ? 3 : a.times > 1 ? 2 : a.animal === "his" ? 1 : 0);
    return arms.flatMap((a, arm) => Array.from({ length: a.seeds }, (_, seed) => ({ arm, seed }))).sort((x, y) => dear(arms[y.arm]) - dear(arms[x.arm]) || x.arm - y.arm || x.seed - y.seed);
}
const shared = (bytes) => new SharedArrayBuffer(bytes);
const share = (a) => { const s = new a.constructor(shared(a.byteLength)); s.set(a); return s; };
const netOf = ({ n, E, rowPtr, col, cnt }) => ({ n, E, rowPtr, col, cnt });

/** Everything the run needs, checked: { file, inputs (the hashes), nets: { brain, whole, hers }, plans (one an arm: its net, cells, rate and weight) }. */
export async function loadAll(a, { root = ENG, pins = T.SOURCES, check = T.fetchCheck } = {}) {
    const circuitText = fs.readFileSync(path.join(root, T.TASTE.files.circuit), "utf8"), record = JSON.parse(fs.readFileSync(path.join(root, T.TASTE.files.fetch), "utf8")), ck = check({ circuitText, record });
    if (!ck.held) throw new Error(`flyTasteRun: 19a's file is not whole: ${ck.checks.filter((c) => !c.held).map((c) => c.name).join("; ")}`);
    const file = ck.file;
    if (T.rowsA(file).NAMED !== true || file.scale.k === null) throw new Error("flyTasteRun: 19a did not name the cells, or gave no scale: 19b waits for an amendment (31.2)");
    const bytes = fs.readFileSync(a.graph), graph = Ear.sha256(bytes), hers = { herConnectivity: path.join(a.shiu, pins.herConnectivity.file), herCompleteness: path.join(a.shiu, pins.herCompleteness.file), herAnnotations: a.herAnnotations };
    if (graph !== record.graph.sha256) throw new Error("flyTasteRun: his graph is not the one the record names");
    const inputs = { circuit: Ear.sha256(circuitText), graph };
    for (const [k, p] of Object.entries(hers)) { inputs[k] = fileSha(p); if (inputs[k] !== pins[k].sha256) throw new Error(`flyTasteRun: ${pins[k].file} is not the pinned one`); }
    const buffer = shared(bytes.length); new Uint8Array(buffer).set(bytes);
    const whole = T.graphOf(buffer), brain = T.subNet(whole, whole.brain, shared);
    const her = await F.connectomeFrom({ csvText: fs.readFileSync(hers.herCompleteness, "utf8"), parquetBytes: fs.readFileSync(hers.herConnectivity), compressors: F.nodeCompressors(zlib) });
    const nets = { brain: netOf(brain), whole: netOf(whole), hers: { n: her.net.n, E: her.net.E, rowPtr: share(her.net.rowPtr), col: share(her.net.col), cnt: share(her.net.cnt) } };
    const indexOf = (ids) => { const m = new Map(); for (let i = 0; i < ids.length; i++) m.set(ids[i], i); return m; }, at = { brain: indexOf(brain.ids), whole: indexOf(whole.ids), hers: her.index };
    const group = T.hersOf(fs.readFileSync(hers.herAnnotations, "utf8"), her.index);
    const plans = T.ARMS.map((x) => ({ net: x.net, hz: x.hz, m: T.weightOf(x, file.scale.k), ...T.cellsOf(x, { file, index: at[x.net], her: group }) }));
    return { file, inputs, nets, plans };
}

/** Every trial of the plans, by `workers` threads that share the nets: [[trial, ...] for each arm], in seed order. */
export async function runTrials({ nets, plans, arms = T.ARMS, workers, log = () => {} }) {
    const jobs = jobsOf(arms), next = new Int32Array(shared(4)), trials = arms.map(() => []); let done = 0;
    await Promise.all(Array.from({ length: Math.min(workers, jobs.length) }, () => new Promise((ok, bad) => {
        const w = new Worker(HERE, { workerData: { flyTaste: true, nets, plans, jobs, next } });
        w.on("message", ({ arm, trial }) => { trials[arm].push(trial); if (++done % 20 === 0 || done === jobs.length) log(`  ${done} of ${jobs.length} trials`); });
        w.on("error", bad); w.on("exit", (code) => (code === 0 ? ok() : bad(new Error(`flyTasteRun: a worker ended with code ${code}`))));
    })));
    if (done !== jobs.length) throw new Error(`flyTasteRun: ${done} of ${jobs.length} trials came back`);
    for (const t of trials) t.sort((x, y) => x.seed - y.seed);
    return trials;
}
function work({ nets, plans, jobs, next }) {
    for (let j = Atomics.add(next, 0, 1); j < jobs.length; j = Atomics.add(next, 0, 1)) {
        const { arm, seed } = jobs[j], p = plans[arm], t0 = performance.now(), trial = T.trialOf(nets[p.net], p, seed);
        parentPort.postMessage({ arm, trial: { ...trial, seconds: (performance.now() - t0) / 1000 } });
    }
}

/** The command. The gate hands it another root, made-up pins and a check; the command line hands it nothing. Returns the run file's object. */
export async function main(argv, { root = ENG, pins, check, modules = () => modulesOf([...ENTRY]), log = (l) => console.log(l) } = {}) {
    const a = argsOf(argv), out = path.join(root, T.TASTE.files.run);
    if (fs.existsSync(out)) throw new Error(`flyTasteRun: ${T.TASTE.files.run} is there already (a run is never written over)`);
    // the modules are hashed BEFORE the trials: the files that ran, not files changed while they ran
    const hashes = modules(), t0 = Date.now(), before = os.loadavg();
    const { file, inputs, nets, plans } = await loadAll(a, { root, ...(pins ? { pins } : {}), ...(check ? { check } : {}) }), loaded = (Date.now() - t0) / 1000, total = T.ARMS.reduce((n, x) => n + x.seeds, 0);
    log(`REGISTERED: ${T.ARMS.length} arms, ${total} trials of ${T.TASTE.model.steps} steps, ${a.workers} workers (${loaded.toFixed(1)} s to load and check)`);
    const trials = await runTrials({ nets, plans, workers: a.workers, log });
    const run = { round: T.TASTE.round, section: T.TASTE.registration.section, registeredAt: T.TASTE.registration.registeredAt, kind: "registered", at: new Date(t0).toISOString(), node: process.version, cores: os.cpus().length, workers: a.workers,
        seconds: (Date.now() - t0) / 1000, load: { before, after: os.loadavg() }, modules: hashes, inputs, k: file.scale.k, steps: T.TASTE.model.steps, nets: Object.fromEntries(Object.entries(nets).map(([k, x]) => [k, { n: x.n, E: x.E }])),
        arms: T.ARMS.map((x, i) => ({ ...x, weight: plans[i].m, cells: { driven: plans[i].drive.length, silenced: plans[i].silence.length }, trials: trials[i] })) };
    const text = `${JSON.stringify(run)}\n`;
    fs.writeFileSync(out, text, { flag: "wx" });
    log(`wrote ${T.TASTE.files.run} (${Buffer.byteLength(text)} bytes, sha256 ${Ear.sha256(text)}) in ${run.seconds.toFixed(1)} s`);
    log("NOT READ: tools/flyDayStage19bAgg.mjs is the one reader, after this file is committed.");
    return run;
}

if (!isMainThread && workerData && workerData.flyTaste) work(workerData);
else if (process.argv[1] && path.resolve(process.argv[1]) === HERE) { try { await main(process.argv.slice(2)); } catch (e) { console.error(String((e && e.message) || e)); process.exit(2); } }
