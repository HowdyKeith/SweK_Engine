// WebGLEngine/tools/ship/headToHead192Cmd.mjs -- runs Round H190 (brain/HEAD_TO_HEAD.md) on this box's GPU.
//   node tools/ship/headToHead192Cmd.mjs read [--allow-software [--steps N] [--only "HANG 5,FOLD 5"]]
// Writes brain/rig-results/head-to-head192.json. On a software adapter it measures nothing; --allow-software rehearses and writes nothing.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead192.mjs";
import { adapterIsHardware } from "./headToHead139.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2), SMOKE = args.includes("--allow-software");
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 && SMOKE ? args[i + 1] : d; }, steps = Number(opt("--steps", H.STEPS)), only = opt("--only", null);
const write = (r) => {
    for (const l of H.report(r)) console.log("[h192] " + l);
    if (SMOKE) return;
    const out = path.join(ENG, "brain/rig-results/head-to-head192.json"); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, JSON.stringify(r, null, 1));
};
async function read() {
    const skip = headlessGpuSkipReason(); if (skip) { write({ round: "H192", adapter: null, notRun: skip }); return exitCleanly(0); }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__h192Instance = inst;
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" }), info = (adapter && adapter.info) || {}, name = [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed";
    if (!adapterIsHardware(name) && !SMOKE) { write({ round: "H192", adapter: name }); return exitCleanly(0); }
    const stampable = !!(adapter.features && adapter.features.has("timestamp-query"));
    if (!stampable && !SMOKE) { write({ round: "H192", adapter: name, notRun: "the adapter offers no timestamp-query, and the round reads how long the card works" }); return exitCleanly(0); }
    const dev = await adapter.requestDevice(stampable ? { requiredFeatures: ["timestamp-query"] } : {}), dir = path.join(ENG, "physics/learned/nedo");
    const resident = makeNedoResident(dev, { manifest: JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8")), bytes: new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))),
                                             BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage, network: "tiled", edgeForm: "cross" });
    const r = { round: "H192", adapter: name, smoke: SMOKE, cells: {} }, card = await startCard(), t0 = Date.now(); r.empty = H.emptyCost(dev);
    console.log(`[h192] an empty command buffer: ${r.empty.ms.toFixed(4)} ms (median of ${r.empty.goes})`);
    for (const c of H.CELLS) {
        if (only && !only.split(",").includes(c.key)) continue;
        await H.runCell(c, resident, { steps: Math.min(steps, 20), stampable });   // compiles every pipeline and warms the card
        r.cells[c.key] = await H.runCell(c, resident, { steps, stampable });
        console.log(`[h192] ${((Date.now() - t0) / 1000).toFixed(0)} s: ${c.key} done`);
    }
    r.seconds = (Date.now() - t0) / 1000; r.card = await card.end(); console.log(r.card.line); r.checks = H.checks(r); r.parts = H.partsOf(r); r.verdict = H.verdictOf(r); write(r); exitCleanly(0);
}
if (args[0] === "read") await read();
else { console.log("usage: node tools/ship/headToHead192Cmd.mjs read [--allow-software [--steps N] [--only \"HANG 5,FOLD 5\"]]"); process.exit(2); }
