// WebGLEngine/tools/ship/headToHead197Cmd.mjs -- runs Round H197 (brain/HEAD_TO_HEAD.md) on this box's GPU and CPU; no exports.
//   node tools/ship/headToHead197Cmd.mjs read [--allow-software [--steps N] [--only "CHAIN,HEAP"]]
// Writes brain/rig-results/head-to-head197.json. On a software adapter it measures nothing; --allow-software rehearses and writes nothing.
// Each cell is timed first, with no reference solve in the way, and graded after.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead194.mjs";
import * as Q from "./headToHead197.mjs";
import { adapterIsHardware } from "./headToHead139.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { makeNedoRigidDevice } from "../../physics/learned/nedoRigidDevice.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), DIR = path.join(ENG, "physics/learned/nedo"), args = process.argv.slice(2), SMOKE = args.includes("--allow-software");
const t0 = Date.now(), say = (m) => console.log(`[h197] ${((Date.now() - t0) / 1000).toFixed(0)} s: ${m}`);
if (args[0] === "read") say("H197 reads"); else { console.log('usage: node tools/ship/headToHead197Cmd.mjs read [--allow-software [--steps N] [--only "CHAIN,HEAP"]]'); process.exit(args[0] ? 1 : 0); }
const manifest = JSON.parse(fs.readFileSync(path.join(DIR, "nedo-rigid-pr8.manifest.json"), "utf8")), bytes = new Uint8Array(fs.readFileSync(path.join(DIR, "nedo-rigid-pr8.f32.bin"))), W = loadWeights(manifest, bytes);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 && SMOKE && args[i + 1] ? args[i + 1] : d; };
const write = (r) => {
    for (const l of Q.report(r)) console.log("[h197] " + l);
    if (SMOKE) return;
    const out = path.join(ENG, "brain/rig-results/head-to-head197.json"); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, JSON.stringify(r, null, 1) + "\n");
};
const skip = headlessGpuSkipReason();
if (skip) { write({ round: "H197", adapter: null, notRun: skip }); exitCleanly(0); } else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__h197Instance = inst;
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" }), info = (adapter && adapter.info) || {}, name = [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed";
    if (!adapterIsHardware(name) && !SMOKE) { write({ round: "H197", adapter: name, notRun: "a software adapter" }); exitCleanly(0); } else {
        const dev = await adapter.requestDevice(), gpu = makeNedoRigidDevice(dev, { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage });
        const steps = Number(opt("--steps", H.STEPS)), only = opt("--only", null);
        const r = { round: "H197", adapter: name, smoke: SMOKE, cpu: os.cpus()[0].model, node: process.version, agreement: {}, cells: {} }, card = await startCard();
        for (const c of H.CELLS) {
            if (only && !only.split(",").includes(c.key)) continue;
            const d = r.cells[c.key] = { bodies: c.make().n, finite: true, times: {}, curve: [], counts: {}, arms: {} };
            for (const k of H.ITERS) {
                const once = async (n) => { const w = c.make(), net = gpu.bind(w), t = await H.timeDevice(w, net, k, n); net.destroy(); d.finite &&= t.finite; return t; };
                await once(Math.min(8, steps)); const runs = []; for (let i = 0; i < H.REPEATS; i++) runs.push(await once(steps));
                d.times[`NEDO-${k}`] = H.timeOf(runs);
            }
            H.timeCpu(c.make(), W, "LBFGS", 20, Math.min(8, steps));   // the engine compiles the CPU path here, not on the curve's first count
            d.curve = H.curveOf((k) => H.timeOf(Array.from({ length: H.REPEATS }, () => H.timeCpu(c.make(), W, "LBFGS", k, steps))), d.times["NEDO-20"]);
            d.counts = Q.opponents(d.curve, d.times);
            say(`${c.key} timed: NeDO ${H.ITERS.map((k) => d.times[`NEDO-${k}`].toFixed(2)).join(" / ")} ms; L-BFGS gets ${H.ITERS.map((k) => d.counts[`UNDER-${k}`] ?? "none").join(" / ")} iterations`);
            r.agreement[c.key] = await H.agreementOn(c.make(), gpu, W, H.AGREE_AT, SMOKE ? 1 : 20);
            const world = c.make(), net = gpu.bind(world), g = await Q.gradeCell(world, net, W, d.counts, { steps, log: (m) => say(`${c.key} ${m}`) }); net.destroy();
            Object.assign(d, { solves: g.solves, converged: g.converged });
            for (const id of Q.armsOf(d.counts)) d.arms[id] = { median: H.medianOf(g.gaps[id]), gaps: g.gaps[id], finite: g.finite[id] };
            say(`${c.key} graded: the reference finished ${g.converged} of ${g.solves}`);
        }
        r.card = await card.end(); if (r.card && r.card.line) console.log(r.card.line); gpu.destroy();
        r.seconds = (Date.now() - t0) / 1000;
        if (!SMOKE) { r.checks = Q.checks(r); r.parts = Q.partsOf(r); r.verdict = Q.verdictOf(r); }
        write(r); exitCleanly(0);
    }
}
