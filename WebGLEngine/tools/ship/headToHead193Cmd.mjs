// WebGLEngine/tools/ship/headToHead193Cmd.mjs -- runs Round H193 (brain/HEAD_TO_HEAD.md) on this box's GPU and CPU; no exports.
//   node tools/ship/headToHead193Cmd.mjs read [--allow-software [--steps N] [--repeats N] [--only "SOFT,SOFT12"]]
// Writes brain/rig-results/head-to-head193.json. On a software adapter it measures nothing; --allow-software rehearses and writes nothing.
// The timing runs first, alone; the grading after it, on worker threads.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead193.mjs";
import { deviceRun, cpuRun, timeOf, agreement } from "./headToHead188.mjs";
import { softForwards } from "./headToHead178.mjs";
import { adapterIsHardware } from "./headToHead139.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), DIR = path.join(ENG, "physics/learned/nedo"), args = process.argv.slice(2), SMOKE = args.includes("--allow-software");
const manifest = JSON.parse(fs.readFileSync(path.join(DIR, "nedo-2026-12-08.manifest.json"), "utf8")), bytes = new Uint8Array(fs.readFileSync(path.join(DIR, "nedo-2026-12-08.f32.bin"))), weights = { released: loadWeights(manifest, bytes) };
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 && SMOKE ? args[i + 1] : d; };
const write = (r) => {
    for (const l of H.report(r)) console.log("[h193] " + l);
    if (SMOKE) return;
    const out = path.join(ENG, "brain/rig-results/head-to-head193.json"); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, JSON.stringify(r, null, 1));
};
const t0 = Date.now(), say = (m) => console.log(`[h193] ${((Date.now() - t0) / 1000).toFixed(0)} s: ${m}`), now = () => performance.now();
/** Grades jobs [{ key, id, trace, count, steps }] on worker threads, the largest blocks first. into[key][id] is each one's grade. */
function gradeAll(jobs, into) {
    const queue = jobs.slice().sort((a, b) => H.CELLS.findIndex((c) => c.key === b.key) - H.CELLS.findIndex((c) => c.key === a.key));
    return Promise.all(Array.from({ length: Math.min(queue.length, Math.max(1, Math.min(8, os.cpus().length - 1))) }, () => new Promise((yes, no) => {
        const w = new Worker(fileURLToPath(import.meta.url)), next = () => w.postMessage(queue.shift() ?? null);
        w.on("message", ({ key, id, out }) => { (into[key] ??= {})[id] = out; say(`${key} ${id} graded: the reference converged on ${out.converged} of ${out.solves}, ${out.rescued} by its fallback`); next(); }); w.on("error", no); w.on("exit", yes); next();
    })));
}
async function read() {
    const skip = headlessGpuSkipReason(); if (skip) { write({ round: "H193", adapter: null, notRun: skip }); return exitCleanly(0); }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__h193Instance = inst;
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" }), info = (adapter && adapter.info) || {}, name = [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed";
    if (!adapterIsHardware(name) && !SMOKE) { write({ round: "H193", adapter: name }); return exitCleanly(0); }
    const dev = await adapter.requestDevice(), resident = makeNedoResident(dev, { manifest, bytes, network: "tiled", BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage });
    const steps = Number(opt("--steps", H.STEPS)), repeats = Number(opt("--repeats", H.REPEATS)), only = opt("--only", null), jobs = [], r = { round: "H193", adapter: name, smoke: SMOKE, cpu: os.cpus()[0].model, node: process.version, reference: H.REFERENCE, agreement: {}, cells: {} };
    const card = await startCard();
    for (const c of H.CELLS) {
        if (only && !only.split(",").includes(c.key)) continue;
        const model = H.modelOf(c), nets = softForwards(model, weights), d = r.cells[c.key] = { n: model.n, tets: model.volume.length, same: true, times: {}, curve: [], around: {}, arms: {} };
        for (const k of H.ITERS) {
            await deviceRun(model, nets.graph, resident, k, now, steps); const runs = [];
            for (let i = 0; i < repeats; i++) runs.push(await deviceRun(model, nets.graph, resident, k, now, steps));
            const last = runs[0].trace.at(-1); d.same &&= runs.every((q) => q.trace.at(-1).every((v, i) => v === last[i]));
            d.times[`NEDO-${k}`] = timeOf(runs); jobs.push({ key: c.key, id: `NEDO-${k}`, trace: runs[0].trace, steps });
            if (c.key === H.INVERT_ON && H.BASE === `NEDO-${k}`) r.inversion = H.inversionOf(model, runs[0].trace);
        }
        cpuRun(model, nets, "LBFGS", 20, now, steps);   // the engine compiles the CPU path here, not on the curve's first count
        d.curve = H.curveOf((k) => { cpuRun(model, nets, "LBFGS", k, now, steps); return timeOf(Array.from({ length: repeats }, () => cpuRun(model, nets, "LBFGS", k, now, steps))); }, d.times["NEDO-20"]);
        for (const k of H.ITERS) { const { over } = d.around[k] = H.around(d.curve, d.times[`NEDO-${k}`]); if (over && !jobs.some((j) => j.key === c.key && j.count === over.count)) jobs.push({ key: c.key, id: `LBFGS-${over.count}`, count: over.count, steps }); }
        if (H.AGREE_ON.includes(c.key)) r.agreement[c.key] = await agreement(model, nets, resident, SMOKE ? { every: 2, states: 3 } : {});
        if (c.key === H.INVERT_ON) { r.mends = {}; for (const m of H.MENDS) r.mends[m.id] = await H.mendRun(model, nets.graph, resident, m, steps); }
        say(`${c.key} timed: NeDO ${H.ITERS.map((k) => d.times[`NEDO-${k}`].toFixed(2)).join(" / ")} ms, L-BFGS gets ${H.ITERS.map((k) => (d.around[k].over ? d.around[k].over.count : "no count")).join(" / ")} iterations`);
    }
    r.card = await card.end(); console.log(r.card.line);   // the card's work ends here: the grading is this CPU's
    const graded = {}; await gradeAll(jobs, graded);
    for (const [key, d] of Object.entries(r.cells)) for (const k of H.ITERS) { d.arms[`NEDO-${k}`] = graded[key][`NEDO-${k}`]; if (d.around[k].over) d.arms[`OVER-${k}`] = graded[key][`LBFGS-${d.around[k].over.count}`]; }
    r.seconds = (Date.now() - t0) / 1000; if (!SMOKE) { r.checks = H.checks(r); r.parts = H.partsOf(r); r.verdict = H.verdictOf(r); } write(r); exitCleanly(0);
}
if (!isMainThread) parentPort.on("message", (j) => { if (!j) return process.exit(0); parentPort.postMessage({ key: j.key, id: j.id, out: H.grade(H.CELLS.find((c) => c.key === j.key), weights, j) }); });
else if (args[0] === "read") await read();
else { console.log("usage: node tools/ship/headToHead193Cmd.mjs read [--allow-software [--steps N] [--repeats N] [--only \"SOFT,SOFT12\"]]"); process.exit(2); }
