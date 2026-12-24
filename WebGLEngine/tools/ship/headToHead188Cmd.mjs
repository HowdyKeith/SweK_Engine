// WebGLEngine/tools/ship/headToHead188Cmd.mjs -- runs Round H188 (brain/HEAD_TO_HEAD.md) on this box's GPU and CPU; no exports.
//   node tools/ship/headToHead188Cmd.mjs read [--allow-software [--steps N] [--repeats N] [--only "SOFT,SOFT8"]]
// Writes brain/rig-results/head-to-head188.json. On a software adapter it measures nothing; --allow-software rehearses and writes nothing.
// The timing runs first, alone; the grading after it, on worker threads.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead188.mjs";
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
    for (const l of H.report(r)) console.log("[h188] " + l);
    if (SMOKE) return;
    const out = path.join(ENG, "brain/rig-results/head-to-head188.json"); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, JSON.stringify(r, null, 1));
};
const t0 = Date.now(), say = (m) => console.log(`[h188] ${((Date.now() - t0) / 1000).toFixed(0)} s: ${m}`), now = () => performance.now();
/** Grades jobs [{ key, id, trace, count, steps }] on worker threads, the largest blocks first. */
function gradeAll(jobs, into) {
    const queue = jobs.slice().sort((a, b) => H.CELLS.findIndex((c) => c.key === b.key) - H.CELLS.findIndex((c) => c.key === a.key));
    return Promise.all(Array.from({ length: Math.min(queue.length, Math.max(1, Math.min(8, os.cpus().length - 1))) }, () => new Promise((yes, no) => {
        const w = new Worker(fileURLToPath(import.meta.url)), next = () => w.postMessage(queue.shift() ?? null);
        w.on("message", ({ key, id, out }) => { into[key].arms[id] = out; say(`${key} ${id} graded: median gap ${out.median}`); next(); }); w.on("error", no); w.on("exit", yes); next();
    })));
}
async function read() {
    const skip = headlessGpuSkipReason(); if (skip) { write({ round: "H188", adapter: null, notRun: skip }); return exitCleanly(0); }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__h188Instance = inst;
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" }), info = (adapter && adapter.info) || {}, name = [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed";
    if (!adapterIsHardware(name) && !SMOKE) { write({ round: "H188", adapter: name }); return exitCleanly(0); }
    const dev = await adapter.requestDevice(), resident = makeNedoResident(dev, { manifest, bytes, network: "tiled", BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage });
    const steps = Number(opt("--steps", H.STEPS)), repeats = Number(opt("--repeats", H.REPEATS)), only = opt("--only", null), jobs = [], card = await startCard(), r = { round: "H188", adapter: name, smoke: SMOKE, cpu: os.cpus()[0].model, node: process.version, agreement: {}, cells: {} };
    for (const c of H.CELLS) {
        if (only && !only.split(",").includes(c.key)) continue;
        const model = H.modelOf(c), nets = softForwards(model, weights), d = r.cells[c.key] = { n: model.n, tets: model.volume.length, same: true, finite: true, times: {}, curve: [], equal: {}, arms: {} };
        for (const k of H.ITERS) {
            await H.deviceRun(model, nets.graph, resident, k, now, steps); const runs = [];
            for (let i = 0; i < repeats; i++) runs.push(await H.deviceRun(model, nets.graph, resident, k, now, steps));
            const last = runs[0].trace.at(-1); d.same &&= runs.every((q) => q.trace.at(-1).every((v, i) => v === last[i])); d.finite &&= last.every(Number.isFinite);
            d.times[`NEDO-${k}`] = H.timeOf(runs); if (k === 10) d.least = H.leastOf(model, runs[0].trace); jobs.push({ key: c.key, id: `NEDO-${k}`, trace: runs[0].trace, steps });
        }
        const cpu = (kind, k) => { H.cpuRun(model, nets, kind, k, now, steps); return H.timeOf(Array.from({ length: repeats }, () => H.cpuRun(model, nets, kind, k, now, steps))); };
        for (const k of H.CURVE) { d.curve.push([k, cpu("LBFGS", k)]); if (d.curve.at(-1)[1] >= 2 * d.times["NEDO-20"]) break; }
        for (const k of H.ITERS) { d.equal[k] = H.equalCount(d.curve, d.times[`NEDO-${k}`]); d.times[`EQUAL-${k}`] = cpu("LBFGS", d.equal[k].count); jobs.push({ key: c.key, id: `EQUAL-${k}`, count: d.equal[k].count, steps }); }
        if (H.AGREE_ON.includes(c.key)) { if (!SMOKE) d.cpuNedo = cpu("RELEASED", 10); r.agreement[c.key] = await H.agreement(model, nets, resident, SMOKE ? { every: 2, states: 3 } : {}); }
        say(`${c.key} timed: NeDO ${H.ITERS.map((k) => d.times[`NEDO-${k}`].toFixed(2)).join(" / ")} ms, L-BFGS gets ${H.ITERS.map((k) => d.equal[k].count).join(" / ")} iterations`);
    }
    await gradeAll(jobs, r.cells);
    for (const d of Object.values(r.cells)) d.arms = Object.fromEntries(H.ARMS.map((id) => [id, d.arms[id]]));
    r.seconds = (Date.now() - t0) / 1000; r.card = await card.end(); console.log(r.card.line); if (!SMOKE) { r.checks = H.checks(r); r.parts = H.partsOf(r); r.verdict = H.verdictOf(r); } write(r); exitCleanly(0);
}
if (!isMainThread) parentPort.on("message", (j) => { if (!j) return process.exit(0); parentPort.postMessage({ key: j.key, id: j.id, out: H.grade(H.CELLS.find((c) => c.key === j.key), weights, j) }); });
else if (args[0] === "read") await read();
else { console.log("usage: node tools/ship/headToHead188Cmd.mjs read [--allow-software [--steps N] [--repeats N] [--only \"SOFT,SOFT8\"]]"); process.exit(2); }
