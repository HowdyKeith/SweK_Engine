// WebGLEngine/tools/ship/headToHead194Cmd.mjs -- runs Round H194 (brain/HEAD_TO_HEAD.md) on this box's GPU and CPU; no exports.
//   node tools/ship/headToHead194Cmd.mjs read [--allow-software [--steps N] [--only "CHAIN,HEAP"] [--sizes "6,12"]]
// Writes brain/rig-results/head-to-head194.json. On a software adapter it measures nothing; --allow-software rehearses and writes nothing.
// The arms are timed first, with no reference solve in the way, and graded after (H188's and H193's shape).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead194.mjs";
import { adapterIsHardware } from "./headToHead139.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { makeNedoRigidDevice } from "../../physics/learned/nedoRigidDevice.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), DIR = path.join(ENG, "physics/learned/nedo"), args = process.argv.slice(2), SMOKE = args.includes("--allow-software");
const manifest = JSON.parse(fs.readFileSync(path.join(DIR, "nedo-rigid-pr8.manifest.json"), "utf8")), bytes = new Uint8Array(fs.readFileSync(path.join(DIR, "nedo-rigid-pr8.f32.bin"))), W = loadWeights(manifest, bytes);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 && SMOKE ? args[i + 1] : d; };
const t0 = Date.now(), say = (m) => console.log(`[h194] ${((Date.now() - t0) / 1000).toFixed(0)} s: ${m}`);
const write = (r) => {
    for (const l of H.report(r)) console.log("[h194] " + l);
    if (SMOKE) return;
    const out = path.join(ENG, "brain/rig-results/head-to-head194.json"); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, JSON.stringify(r, null, 1));
};
async function read() {
    const skip = headlessGpuSkipReason(); if (skip) { write({ round: "H194", adapter: null, notRun: skip }); return exitCleanly(0); }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__h194Instance = inst;
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" }), info = (adapter && adapter.info) || {}, name = [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed";
    if (!adapterIsHardware(name) && !SMOKE) { write({ round: "H194", adapter: name }); return exitCleanly(0); }
    const dev = await adapter.requestDevice(), gpu = makeNedoRigidDevice(dev, { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage });
    const steps = Number(opt("--steps", H.STEPS)), only = opt("--only", null), sizes = (opt("--sizes", null) || H.SIZES.join(",")).split(",").map(Number);
    const r = { round: "H194", adapter: name, smoke: SMOKE, cpu: os.cpus()[0].model, node: process.version, reference: H.REFERENCE, stages: gpu.size, sizes: [], agreement: {}, energy: {}, cells: {} };
    const card = await startCard();
    for (const n of sizes) { r.sizes.push(await H.sizePass(n, gpu, W)); const p = r.sizes.at(-1); say(`${n} bodies: device ${p.device.toFixed(3)} ms, CPU ${p.cpu.toFixed(3)} ms`); }
    for (const [key, make] of Object.entries(H.WORLDS)) r.energy[key] = H.energyAgreement(make, SMOKE ? 60 : 120);
    r.unchanged = H.defaultUnchanged(SMOKE ? 1 : 3);
    say(`the flat energy is within ${Math.max(...Object.values(r.energy).flatMap((q) => [q.energy, q.gradient, q.difference])).toExponential(1)}; H178's own path ${r.unchanged ? "unchanged" : "NOT UNCHANGED"}`);
    for (const c of H.CELLS) {
        if (only && !only.split(",").includes(c.key)) continue;
        const d = r.cells[c.key] = { bodies: c.make().n, same: true, times: {}, curve: [], around: {}, solves: 0, converged: 0, rescued: 0, arms: {} };
        for (const k of H.ITERS) {
            const world = c.make(), net = gpu.bind(world); await H.timeDevice(world, net, k, Math.min(8, steps));
            const runs = []; for (let i = 0; i < H.REPEATS; i++) { const w2 = c.make(), n2 = gpu.bind(w2); runs.push(await H.timeDevice(w2, n2, k, steps)); n2.destroy(); }
            net.destroy(); d.times[`NEDO-${k}`] = H.timeOf(runs); d.same &&= runs.every((q) => q.finite && q.steps === steps);
        }
        H.timeCpu(c.make(), W, "LBFGS", 20, Math.min(8, steps));   // the engine compiles the CPU path here, not on the curve's first count
        d.curve = H.curveOf((k) => H.timeOf(Array.from({ length: H.REPEATS }, () => H.timeCpu(c.make(), W, "LBFGS", k, steps))), d.times["NEDO-20"]);
        const counts = {};
        for (const k of H.ITERS) { const { over } = d.around[k] = H.around(d.curve, d.times[`NEDO-${k}`]); if (over) counts[`OVER-${k}`] = over.count; }
        say(`${c.key} timed: NeDO ${H.ITERS.map((k) => d.times[`NEDO-${k}`].toFixed(2)).join(" / ")} ms, L-BFGS gets ${H.ITERS.map((k) => (d.around[k].over ? d.around[k].over.count : "no count")).join(" / ")} iterations`);
        r.agreement[c.key] = await H.agreementOn(c.make(), gpu, W, H.AGREE_AT, SMOKE ? 1 : 20);
        const world = c.make(), net = gpu.bind(world), arms = H.wanted(d);
        const same = await H.sameProblems(world, net, W, arms, counts, { steps, log: (m) => say(`${c.key} ${m}`) });
        net.destroy();
        Object.assign(d, { solves: same.solves, converged: same.converged, rescued: same.rescued });
        for (const id of arms) d.arms[id] = { median: H.medianOf(same.gaps[id]), gaps: same.gaps[id], finite: same.finite[id], count: counts[id] || Number(id.split("-")[1]) };
        say(`${c.key} graded: the reference finished ${same.converged} of ${same.solves}, ${same.rescued} by its fallback`);
    }
    r.card = await card.end(); console.log(r.card.line); gpu.destroy();
    r.seconds = (Date.now() - t0) / 1000;
    if (!SMOKE) { r.checks = H.checks(r); r.parts = H.partsOf(r); r.verdict = H.verdictOf(r); }
    write(r); exitCleanly(0);
}
if (args[0] === "read") await read();
else { console.log("usage: node tools/ship/headToHead194Cmd.mjs read [--allow-software [--steps N] [--only \"CHAIN,HEAP\"] [--sizes \"6,12\"]]"); process.exit(2); }
